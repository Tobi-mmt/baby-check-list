export type BundeslandCode = 
  | "BW" // Baden-Württemberg
  | "BY" // Bayern
  | "BE" // Berlin
  | "BB" // Brandenburg
  | "HB" // Bremen
  | "HH" // Hamburg
  | "HE" // Hessen
  | "MV" // Mecklenburg-Vorpommern
  | "NI" // Niedersachsen
  | "NW" // Nordrhein-Westfalen
  | "RP" // Rheinland-Pfalz
  | "SL" // Saarland
  | "SN" // Sachsen
  | "ST" // Sachsen-Anhalt
  | "SH" // Schleswig-Holstein
  | "TH"; // Thüringen

export interface Bundesland {
  code: BundeslandCode;
  name: string;
}

export const BUNDESLAENDER: Bundesland[] = [
  { code: "BW", name: "Baden-Württemberg" },
  { code: "BY", name: "Bayern" },
  { code: "BE", name: "Berlin" },
  { code: "BB", name: "Brandenburg" },
  { code: "HB", name: "Bremen" },
  { code: "HH", name: "Hamburg" },
  { code: "HE", name: "Hessen" },
  { code: "MV", name: "Mecklenburg-Vorpommern" },
  { code: "NI", name: "Niedersachsen" },
  { code: "NW", name: "Nordrhein-Westfalen" },
  { code: "RP", name: "Rheinland-Pfalz" },
  { code: "SL", name: "Saarland" },
  { code: "SN", name: "Sachsen" },
  { code: "ST", name: "Sachsen-Anhalt" },
  { code: "SH", name: "Schleswig-Holstein" },
  { code: "TH", name: "Thüringen" },
];

/**
 * Holt den Link für ein bestimmtes Bundesland
 */
export function getLinkForBundesland(
  link: string | Record<string, string> | undefined,
  bundesland: BundeslandCode | null
): string | undefined {
  if (!link) return undefined;
  
  if (typeof link === "string") {
    return link;
  }
  
  if (typeof link === "object") {
    if (bundesland && link[bundesland]) {
      return link[bundesland];
    }
    if (link.default) {
      return link.default;
    }
  }
  
  return undefined;
}

/**
 * Holt den Link-Text für ein bestimmtes Bundesland
 */
export function getLinkTextForBundesland(
  linkText: string | Record<string, string> | undefined,
  bundesland: BundeslandCode | null
): string | undefined {
  if (!linkText) return undefined;
  
  if (typeof linkText === "string") {
    return linkText;
  }
  
  if (typeof linkText === "object") {
    if (bundesland && linkText[bundesland]) {
      return linkText[bundesland];
    }
    if (linkText.default) {
      return linkText.default;
    }
  }
  
  return undefined;
}

