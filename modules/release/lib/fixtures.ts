export const people = [
  { value: "morgan", label: "Morgan Lee" },
  { value: "alex", label: "Alex Chen" },
  { value: "samira", label: "Samira Khan" },
] as const;

export const changes = [
  { id: "webhooks", owner: "Morgan Lee", status: "review", tag: "billing" },
  { id: "pdf", owner: "Alex Chen", status: "draft", tag: "invoices" },
  { id: "tax", owner: "Samira Khan", status: "published", tag: "billing" },
  { id: "cache", owner: "Morgan Lee", status: "review", tag: "payments" },
  { id: "dunning", owner: "Alex Chen", status: "draft", tag: "customers" },
  { id: "ledger", owner: "Morgan Lee", status: "review", tag: "billing" },
  { id: "signature", owner: "Alex Chen", status: "blocked", tag: "billing" },
] as const;

export const statuses = ["published", "review", "draft", "blocked"] as const;
