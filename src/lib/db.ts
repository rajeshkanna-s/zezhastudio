import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { createPublication, provisionTenant } from "./provision";
import { hashPassword } from "./password";
import type { PageRow, Section } from "./types";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  is_admin INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tenants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id INTEGER NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  template_id TEXT NOT NULL,
  tagline TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  theme TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  is_home INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0,
  sections TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL,
  UNIQUE(tenant_id, slug)
);
CREATE TABLE IF NOT EXISTS publications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  note TEXT,
  snapshot TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tenant_live (
  tenant_id INTEGER PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  publication_id INTEGER NOT NULL REFERENCES publications(id)
);
CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  form_name TEXT NOT NULL DEFAULT 'Contact form',
  name TEXT,
  email TEXT,
  phone TEXT,
  message TEXT,
  data TEXT NOT NULL DEFAULT '{}',
  page_slug TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS modules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  singular TEXT,
  description TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS module_fields (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  module_id INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  label TEXT NOT NULL,
  type TEXT NOT NULL,
  required INTEGER NOT NULL DEFAULT 0,
  options TEXT,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS module_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  module_id INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  data TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS workflows (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  trigger_type TEXT NOT NULL,
  action_type TEXT NOT NULL,
  config TEXT NOT NULL DEFAULT '{}',
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS workflow_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  workflow_id INTEGER REFERENCES workflows(id) ON DELETE SET NULL,
  workflow_name TEXT,
  status TEXT NOT NULL,
  detail TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  filename TEXT,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL DEFAULT 0,
  data BLOB NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_media_tenant ON media(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pages_tenant ON pages(tenant_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_tenant ON enquiries(tenant_id, created_at);
CREATE INDEX IF NOT EXISTS idx_records_module ON module_records(module_id);
CREATE INDEX IF NOT EXISTS idx_runs_tenant ON workflow_runs(tenant_id, created_at);
`;

const globalForDb = globalThis as unknown as { __zezhaDb?: Database.Database };

export function getDb(): Database.Database {
  if (globalForDb.__zezhaDb) return globalForDb.__zezhaDb;

  const dir = process.env.DATA_DIR || path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  const db = new Database(path.join(dir, "zezha.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);

  const count = (db.prepare(`SELECT COUNT(*) AS n FROM users`).get() as { n: number }).n;
  if (count === 0) seedDemo(db);

  globalForDb.__zezhaDb = db;
  return db;
}

function ago(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

function seedDemo(db: Database.Database) {
  const insertUser = db.prepare(
    `INSERT INTO users (email, name, password_hash, is_admin, created_at) VALUES (?, ?, ?, ?, ?)`
  );
  const adminId = Number(
    insertUser.run("admin@zezha.in", "Zezha Admin", hashPassword("admin1234"), 1, ago(24 * 90)).lastInsertRowid
  );
  const demoId = Number(
    insertUser.run("demo@zezha.in", "Meera Iyer", hashPassword("demo1234"), 0, ago(24 * 30)).lastInsertRowid
  );
  const careId = Number(
    insertUser.run("ananya@carefirst.in", "Dr. Ananya Rao", hashPassword("carefirst1234"), 0, ago(24 * 12)).lastInsertRowid
  );
  void adminId;

  const work = db.transaction(() => {
    const saffron = provisionTenant(db, {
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

    createPublication(db, saffron.tenantId, "Initial launch");

    const home = db.prepare(`SELECT * FROM pages WHERE id = ?`).get(saffron.homePageId) as PageRow;
    const sections = JSON.parse(home.sections) as Section[];
    const hero = sections.find((s) => s.type === "hero");
    if (hero) {
      hero.props.eyebrow = "Saffron Table · Indiranagar · Since 2012";
    }
    const cta = sections.find((s) => s.type === "cta");
    if (cta) {
      cta.props.text = "Walk-ins are welcome, but a table is never guaranteed after 7 pm. Reserve ahead in seconds.";
    }
    db.prepare(`UPDATE pages SET sections = ?, updated_at = ? WHERE id = ?`).run(
      JSON.stringify(sections),
      ago(24 * 4),
      home.id
    );
    createPublication(db, saffron.tenantId, "Refreshed homepage copy");

    const insertEnquiry = db.prepare(
      `INSERT INTO enquiries (tenant_id, form_name, name, email, phone, message, data, page_slug, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'contact', ?, ?)`
    );
    const enquiries: Array<[string, string, string, string, string, Record<string, string>, string, number]> = [
      ["Table reservation", "Anitha Krishnan", "anitha.k@example.com", "+91 98450 11223", "Dinner for 4 on Saturday around 8 pm, please.", { name: "Anitha Krishnan", phone: "+91 98450 11223", email: "anitha.k@example.com", date: "2026-12-20", guests: "4", message: "Dinner for 4 on Saturday around 8 pm, please." }, "new", 1],
      ["Table reservation", "Rahul Verma", "rahul.v@example.com", "+91 99860 44551", "Anniversary dinner — could we get a quiet corner table?", { name: "Rahul Verma", phone: "+91 99860 44551", email: "rahul.v@example.com", date: "2026-12-22", guests: "2", message: "Anniversary dinner — could we get a quiet corner table?" }, "contacted", 6],
      ["Contact enquiry", "Sneha Pillai", "sneha.p@example.com", "+91 99001 77820", "Do you cater for a birthday party of 20 people?", { name: "Sneha Pillai", phone: "+91 99001 77820", email: "sneha.p@example.com", message: "Do you cater for a birthday party of 20 people?" }, "contacted", 28],
      ["Table reservation", "Imran Shaikh", "imran.s@example.com", "+91 97410 22334", "Lunch for 6 on Friday.", { name: "Imran Shaikh", phone: "+91 97410 22334", email: "imran.s@example.com", date: "2026-12-26", guests: "6", message: "Lunch for 6 on Friday." }, "closed", 52],
      ["Table reservation", "Deepa Rao", "deepa.r@example.com", "+91 98862 55110", "Any vegan options for the tasting menu?", { name: "Deepa Rao", phone: "+91 98862 55110", email: "deepa.r@example.com", date: "2026-12-27", guests: "2", message: "Any vegan options for the tasting menu?" }, "new", 0.4],
    ];
    for (const [formName, name, email, phone, message, data, status, hours] of enquiries) {
      insertEnquiry.run(saffron.tenantId, formName, name, email, phone, message, JSON.stringify(data), status, ago(hours));
    }

    const insertWorkflow = db.prepare(
      `INSERT INTO workflows (tenant_id, name, trigger_type, action_type, config, enabled, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const wf1 = Number(
      insertWorkflow.run(saffron.tenantId, "Acknowledge every reservation", "form_submitted", "notify", JSON.stringify({ title: "New {formName} from {name}", body: "{name} · {phone} — {message}" }), 1, ago(24 * 10)).lastInsertRowid
    );
    const wf2 = Number(
      insertWorkflow.run(saffron.tenantId, "Send bookings to our CRM", "form_submitted", "webhook", JSON.stringify({ url: "https://example.com/hooks/saffron-bookings" }), 0, ago(24 * 3)).lastInsertRowid
    );

    const insertRun = db.prepare(
      `INSERT INTO workflow_runs (tenant_id, workflow_id, workflow_name, status, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)`
    );
    insertRun.run(saffron.tenantId, wf1, "Acknowledge every reservation", "success", "Created 1 notification", ago(1));
    insertRun.run(saffron.tenantId, wf1, "Acknowledge every reservation", "success", "Created 1 notification", ago(0.4));
    insertRun.run(saffron.tenantId, wf2, "Send bookings to our CRM", "skipped", "Workflow is paused", ago(0.4));

    const insertNotification = db.prepare(
      `INSERT INTO notifications (tenant_id, title, body, read, created_at) VALUES (?, ?, ?, ?, ?)`
    );
    insertNotification.run(saffron.tenantId, "New Table reservation from Anitha Krishnan", "Anitha Krishnan · +91 98450 11223 — Dinner for 4 on Saturday around 8 pm, please.", 0, ago(1));
    insertNotification.run(saffron.tenantId, "New Table reservation from Deepa Rao", "Deepa Rao · +91 98862 55110 — Any vegan options for the tasting menu?", 0, ago(0.4));

    const carefirst = provisionTenant(db, {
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
    createPublication(db, carefirst.tenantId, "Initial launch");
    const careEnquiry = db.prepare(
      `INSERT INTO enquiries (tenant_id, form_name, name, email, phone, message, data, page_slug, status, created_at)
       VALUES (?, 'Appointment request', ?, ?, ?, ?, ?, 'contact', ?, ?)`
    );
    careEnquiry.run(carefirst.tenantId, "Lakshmi Narayan", "lakshmi.n@example.com", "+91 98441 66778", "Would like to see a cardiologist this week.", JSON.stringify({ name: "Lakshmi Narayan", phone: "+91 98441 66778", email: "lakshmi.n@example.com", department: "Cardiology", preferred_date: "2026-12-21", message: "Would like to see a cardiologist this week." }), "new", ago(2));
    careEnquiry.run(carefirst.tenantId, "Imran Sait", "imran.s@example.com", "+91 97319 22004", "Paediatric vaccination for a 3-year-old.", JSON.stringify({ name: "Imran Sait", phone: "+91 97319 22004", email: "imran.s@example.com", department: "Paediatrics", preferred_date: "2026-12-23", message: "Paediatric vaccination for a 3-year-old." }), "contacted", ago(30));

    const careWf = Number(
      insertWorkflow.run(carefirst.tenantId, "Alert front desk on new appointment requests", "form_submitted", "notify", JSON.stringify({ title: "Appointment request from {name}", body: "{name} · {phone} — {message}" }), 1, ago(24 * 8)).lastInsertRowid
    );
    insertRun.run(carefirst.tenantId, careWf, "Alert front desk on new appointment requests", "success", "Created 1 notification", ago(2));
    insertNotification.run(carefirst.tenantId, "Appointment request from Lakshmi Narayan", "Lakshmi Narayan · +91 98441 66778 — Would like to see a cardiologist this week.", 0, ago(2));
  });
  work();
}
