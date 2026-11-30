const FY_REGEX = /^FY(\d{4})-(\d{2})$/;

export interface FyRange {
  startDate: string;
  endDate: string;
}

export function parseIndianFyRange(fy: string): FyRange | null | "invalid" {
  if (fy === "ALL") return null;
  const match = FY_REGEX.exec(fy);
  if (!match) return "invalid";
  const startYear = Number(match[1]);
  const endShort = Number(match[2]);
  if ((startYear + 1) % 100 !== endShort) return "invalid";
  return {
    startDate: `${startYear}-04-01`,
    endDate: `${startYear + 1}-03-31`,
  };
}
