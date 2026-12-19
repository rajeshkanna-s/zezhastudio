export const TRIGGERS = [
  { value: "form_submitted", label: "Website form submitted" },
  { value: "record_created", label: "Module record created" },
] as const;

export const ACTIONS = [
  { value: "notify", label: "Send a team notification" },
  { value: "webhook", label: "Call a webhook URL" },
] as const;
