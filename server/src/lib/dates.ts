export function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  const day = next.getDate();
  next.setMonth(next.getMonth() + months);
  // Handle months with fewer days (for example Jan 31 -> Feb 28).
  if (next.getDate() < day) next.setDate(0);
  return next;
}
