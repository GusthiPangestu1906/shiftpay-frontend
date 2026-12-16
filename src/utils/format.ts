export function formatCurrency(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-US");
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}
