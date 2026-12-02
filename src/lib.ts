export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function ageFromBirth(birthDate: string) {
  if (!birthDate) return "-";
  const b = new Date(birthDate);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age -= 1;
  return age;
}

export function money(n: number) {
  return n.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fullName(row?: { firstName?: string; lastName?: string } | null) {
  if (!row) return "-";
  return `${row.firstName ?? ""} ${row.lastName ?? ""}`.trim() || "-";
}

export function accountTotal(items: { amount: number }[], discount = 0) {
  const sum = items.reduce((s, i) => s + Number(i.amount || 0), 0);
  return Math.max(0, sum - Number(discount || 0));
}
