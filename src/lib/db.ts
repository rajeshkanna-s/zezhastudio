import { getDatabase, type DatabaseConnection } from "@netlify/database";
import { hashPassword } from "./password";
import { createPublication, provisionTenant } from "./provision";
import type { PageRow, Section } from "./types";

export interface QueryResult<R = Record<string, unknown>> {
  rows: R[];
  rowCount: number | null;
}

export interface SqlExecutor {
  query<R = Record<string, unknown>>(text: string, params?: unknown[]): Promise<QueryResult<R>>;
}

const globalForDb = globalThis as unknown as {
  __zezhaPgDb?: DatabaseConnection;
  __zezhaSeeded?: boolean;
  __zezhaSeedPromise?: Promise<void> | null;
};

function wrapExecutor(target: { query: (text: string, values?: unknown[]) => Promise<{ rows: unknown[]; rowCount: number | null }> }): SqlExecutor {
  return {
    async query<R = Record<string, unknown>>(text: string, params?: unknown[]): Promise<QueryResult<R>> {
      const res = await target.query(text, params);
      return { rows: res.rows as R[], rowCount: res.rowCount ?? null };
    },
  };
}

// Instantiate the Netlify Database client once at module/global scope — never per request.
export function getDb(): DatabaseConnection {
  if (globalForDb.__zezhaPgDb) return globalForDb.__zezhaPgDb;
  const db = getDatabase();
  globalForDb.__zezhaPgDb = db;
  return db;
}

export async function withTx<T>(fn: (client: SqlExecutor) => Promise<T>, opts?: { skipSeed?: boolean }): Promise<T> {
  if (!opts?.skipSeed) await ensureSeeded();
  const pool = getDb().pool as unknown as {
    connect: () => Promise<{
      query: (text: string, values?: unknown[]) => Promise<{ rows: unknown[]; rowCount: number | null }>;
      release: (err?: unknown) => void;
    }>;
  };
  const client = await pool.connect();
  const exec = wrapExecutor(client);
  try {
    await exec.query("BEGIN");
    const result = await fn(exec);
    await exec.query("COMMIT");
    return result;
  } catch (err) {
    try {
      await exec.query("ROLLBACK");
    } catch {
      // ignore rollback error after failed query
    }
    throw err;
  } finally {
    client.release();
  }
}

export async function query<R = Record<string, unknown>>(text: string, params?: unknown[]): Promise<QueryResult<R>> {
  await ensureSeeded();
  const pool = getDb().pool as unknown as {
    query: (text: string, values?: unknown[]) => Promise<{ rows: unknown[]; rowCount: number | null }>;
  };
  return wrapExecutor(pool).query<R>(text, params);
}

export async function queryOne<R = Record<string, unknown>>(text: string, params?: unknown[]): Promise<R | null> {
  const res = await query<R>(text, params);
  return res.rows[0] ?? null;
}

function ago(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

export async function ensureSeeded(): Promise<void> {
  if (globalForDb.__zezhaSeeded) return;
  if (!globalForDb.__zezhaSeedPromise) {
    globalForDb.__zezhaSeedPromise = (async () => {
      await withTx(
        async (tx) => {
          await tx.query("SELECT pg_advisory_xact_lock(728391042)");
          const countRes = await tx.query<{ n: string | number }>("SELECT COUNT(*) AS n FROM users");
          const count = Number(countRes.rows[0]?.n ?? 0);
          if (count === 0) {
            await seedDemo(tx);
          }
        },
        { skipSeed: true }
      );
      globalForDb.__zezhaSeeded = true;
    })().catch((err) => {
      globalForDb.__zezhaSeedPromise = null;
      throw err;
    });
  }
  await globalForDb.__zezhaSeedPromise;
}

async function seedDemo(tx: SqlExecutor) {
  const insertUser = async (email: string, name: string, password: string, isAdmin: number, createdAt: string) => {
    const res = await tx.query<{ id: number }>(
      `INSERT INTO users (email, name, password_hash, is_admin, created_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [email, name, hashPassword(password), isAdmin, createdAt]
    );
    return Number(res.rows[0]!.id);
  };

  await insertUser("admin@zezha.in", "Zezha Admin", "admin1234", 1, ago(24 * 90));
  const demoId = await insertUser("demo@zezha.in", "Meera Iyer", "demo1234", 0, ago(24 * 30));
  const careId = await insertUser("ananya@carefirst.in", "Dr. Ananya Rao", "carefirst1234", 0, ago(24 * 12));

  const saffron = await provisionTenant(tx, {
    ownerId: demoId,
    name: "Saffron Table",
    slug: "saffron-table",
    category: "restaurant",
    templateId: "saffron-table",
    phone: "+91 80 4123 7788",
    email: "hello@saffrontable.in",
    address: "12, 100 Feet Road, Indiranagar, Bengaluru 560038",
    createdAt: ago(24 * 21),
  });

  await createPublication(tx, saffron.tenantId, "Initial launch");

  const homeRes = await tx.query<PageRow>(`SELECT * FROM pages WHERE id = $1`, [saffron.homePageId]);
  const home = homeRes.rows[0];
  if (home) {
    const sections = JSON.parse(home.sections) as Section[];
    const hero = sections.find((s) => s.type === "hero");
    if (hero) {
      hero.props.eyebrow = "Saffron Table · Indiranagar · Since 2012";
    }
    const cta = sections.find((s) => s.type === "cta");
    if (cta) {
      cta.props.text = "Walk-ins are welcome, but a table is never guaranteed after 7 pm. Reserve ahead in seconds.";
    }
    await tx.query(`UPDATE pages SET sections = $1, updated_at = $2 WHERE id = $3`, [
      JSON.stringify(sections),
      ago(24 * 4),
      home.id,
    ]);
    await createPublication(tx, saffron.tenantId, "Refreshed homepage copy");
  }

  const enquiries: Array<[string, string, string, string, string, Record<string, string>, string, number]> = [
    ["Table reservation", "Anitha Krishnan", "anitha.k@example.com", "+91 98450 11223", "Dinner for 4 on Saturday around 8 pm, please.", { name: "Anitha Krishnan", phone: "+91 98450 11223", email: "anitha.k@example.com", date: "2026-12-20", guests: "4", message: "Dinner for 4 on Saturday around 8 pm, please." }, "new", 1],
    ["Table reservation", "Rahul Verma", "rahul.v@example.com", "+91 99860 44551", "Anniversary dinner — could we get a quiet corner table?", { name: "Rahul Verma", phone: "+91 99860 44551", email: "rahul.v@example.com", date: "2026-12-22", guests: "2", message: "Anniversary dinner — could we get a quiet corner table?" }, "contacted", 6],
    ["Contact enquiry", "Sneha Pillai", "sneha.p@example.com", "+91 99001 77820", "Do you cater for a birthday party of 20 people?", { name: "Sneha Pillai", phone: "+91 99001 77820", email: "sneha.p@example.com", message: "Do you cater for a birthday party of 20 people?" }, "contacted", 28],
    ["Table reservation", "Imran Shaikh", "imran.s@example.com", "+91 97410 22334", "Lunch for 6 on Friday.", { name: "Imran Shaikh", phone: "+91 97410 22334", email: "imran.s@example.com", date: "2026-12-26", guests: "6", message: "Lunch for 6 on Friday." }, "closed", 52],
    ["Table reservation", "Deepa Rao", "deepa.r@example.com", "+91 98862 55110", "Any vegan options for the tasting menu?", { name: "Deepa Rao", phone: "+91 98862 55110", email: "deepa.r@example.com", date: "2026-12-27", guests: "2", message: "Any vegan options for the tasting menu?" }, "new", 0.4],
  ];
  for (const [formName, name, email, phone, message, data, status, hours] of enquiries) {
    await tx.query(
      `INSERT INTO enquiries (tenant_id, form_name, name, email, phone, message, data, page_slug, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'contact', $8, $9)`,
      [saffron.tenantId, formName, name, email, phone, message, JSON.stringify(data), status, ago(hours)]
    );
  }

  const wf1Res = await tx.query<{ id: number }>(
    `INSERT INTO workflows (tenant_id, name, trigger_type, action_type, config, enabled, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [
      saffron.tenantId,
      "Acknowledge every reservation",
      "form_submitted",
      "notify",
      JSON.stringify({ title: "New {formName} from {name}", body: "{name} · {phone} — {message}" }),
      1,
      ago(24 * 10),
    ]
  );
  const wf1 = Number(wf1Res.rows[0]!.id);

  const wf2Res = await tx.query<{ id: number }>(
    `INSERT INTO workflows (tenant_id, name, trigger_type, action_type, config, enabled, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [
      saffron.tenantId,
      "Send bookings to our CRM",
      "form_submitted",
      "webhook",
      JSON.stringify({ url: "https://example.com/hooks/saffron-bookings" }),
      0,
      ago(24 * 3),
    ]
  );
  const wf2 = Number(wf2Res.rows[0]!.id);

  await tx.query(
    `INSERT INTO workflow_runs (tenant_id, workflow_id, workflow_name, status, detail, created_at) VALUES ($1, $2, $3, $4, $5, $6)`,
    [saffron.tenantId, wf1, "Acknowledge every reservation", "success", "Created 1 notification", ago(1)]
  );
  await tx.query(
    `INSERT INTO workflow_runs (tenant_id, workflow_id, workflow_name, status, detail, created_at) VALUES ($1, $2, $3, $4, $5, $6)`,
    [saffron.tenantId, wf1, "Acknowledge every reservation", "success", "Created 1 notification", ago(0.4)]
  );
  await tx.query(
    `INSERT INTO workflow_runs (tenant_id, workflow_id, workflow_name, status, detail, created_at) VALUES ($1, $2, $3, $4, $5, $6)`,
    [saffron.tenantId, wf2, "Send bookings to our CRM", "skipped", "Workflow is paused", ago(0.4)]
  );

  await tx.query(
    `INSERT INTO notifications (tenant_id, title, body, read, created_at) VALUES ($1, $2, $3, 0, $4)`,
    [saffron.tenantId, "New Table reservation from Anitha Krishnan", "Anitha Krishnan · +91 98450 11223 — Dinner for 4 on Saturday around 8 pm, please.", ago(1)]
  );
  await tx.query(
    `INSERT INTO notifications (tenant_id, title, body, read, created_at) VALUES ($1, $2, $3, 0, $4)`,
    [saffron.tenantId, "New Table reservation from Deepa Rao", "Deepa Rao · +91 98862 55110 — Any vegan options for the tasting menu?", ago(0.4)]
  );

  const carefirst = await provisionTenant(tx, {
    ownerId: careId,
    name: "CareFirst Hospital",
    slug: "carefirst",
    category: "hospital",
    templateId: "carefirst",
    phone: "+91 80 4000 1234",
    email: "care@carefirst.in",
    address: "45, Outer Ring Road, Marathahalli, Bengaluru 560037",
    createdAt: ago(24 * 9),
  });
  await createPublication(tx, carefirst.tenantId, "Initial launch");

  await tx.query(
    `INSERT INTO enquiries (tenant_id, form_name, name, email, phone, message, data, page_slug, status, created_at)
     VALUES ($1, 'Appointment request', $2, $3, $4, $5, $6, 'contact', $7, $8)`,
    [
      carefirst.tenantId,
      "Lakshmi Narayan",
      "lakshmi.n@example.com",
      "+91 98441 66778",
      "Would like to see a cardiologist this week.",
      JSON.stringify({ name: "Lakshmi Narayan", phone: "+91 98441 66778", email: "lakshmi.n@example.com", department: "Cardiology", preferred_date: "2026-12-21", message: "Would like to see a cardiologist this week." }),
      "new",
      ago(2),
    ]
  );
  await tx.query(
    `INSERT INTO enquiries (tenant_id, form_name, name, email, phone, message, data, page_slug, status, created_at)
     VALUES ($1, 'Appointment request', $2, $3, $4, $5, $6, 'contact', $7, $8)`,
    [
      carefirst.tenantId,
      "Imran Sait",
      "imran.s@example.com",
      "+91 97319 22004",
      "Paediatric vaccination for a 3-year-old.",
      JSON.stringify({ name: "Imran Sait", phone: "+91 97319 22004", email: "imran.s@example.com", department: "Paediatrics", preferred_date: "2026-12-23", message: "Paediatric vaccination for a 3-year-old." }),
      "contacted",
      ago(30),
    ]
  );

  const careWfRes = await tx.query<{ id: number }>(
    `INSERT INTO workflows (tenant_id, name, trigger_type, action_type, config, enabled, created_at)
     VALUES ($1, $2, $3, $4, $5, 1, $6) RETURNING id`,
    [
      carefirst.tenantId,
      "Alert front desk on new appointment requests",
      "form_submitted",
      "notify",
      JSON.stringify({ title: "Appointment request from {name}", body: "{name} · {phone} — {message}" }),
      ago(24 * 8),
    ]
  );
  const careWf = Number(careWfRes.rows[0]!.id);
  await tx.query(
    `INSERT INTO workflow_runs (tenant_id, workflow_id, workflow_name, status, detail, created_at) VALUES ($1, $2, $3, $4, $5, $6)`,
    [carefirst.tenantId, careWf, "Alert front desk on new appointment requests", "success", "Created 1 notification", ago(2)]
  );
  await tx.query(
    `INSERT INTO notifications (tenant_id, title, body, read, created_at) VALUES ($1, $2, $3, 0, $4)`,
    [carefirst.tenantId, "Appointment request from Lakshmi Narayan", "Lakshmi Narayan · +91 98441 66778 — Would like to see a cardiologist this week.", ago(2)]
  );
}
