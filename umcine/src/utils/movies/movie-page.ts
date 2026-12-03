export function readMoviePage(value: unknown): number | undefined {
  if (typeof value !== "number" && typeof value !== "string") return undefined;
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 && page <= 500 ? page : undefined;
}
