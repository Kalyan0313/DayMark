const re = /^\d{4}-\d{2}-\d{2}$/;

export function parseDateOnlyUtc(value: string): Date {
  if (!re.test(value)) {
    throw new Error("Expected YYYY-MM-DD");
  }
  return new Date(`${value}T00:00:00.000Z`);
}

export function isDateOnlyString(value: string): boolean {
  return re.test(value);
}
