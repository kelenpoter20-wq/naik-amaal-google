import quarantine from "./book-quarantine.json";
export type BookSource = keyof typeof quarantine;
export function bookItemSafe(source: BookSource, id: string): boolean {
  const entries: Record<string, string[]> = quarantine[source];
  return !Object.prototype.hasOwnProperty.call(entries, id);
}
export const safeBookRows = <T extends [string, ...unknown[]]>(source: BookSource, rows: T[]): T[] => rows.filter((r) => bookItemSafe(source, r[0]));