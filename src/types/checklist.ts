export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  weeksAfterBirth?: number;
  daysAfterBirth?: number;
  weeksBeforeBirth?: number;
  requiresDocument?: string;
  link?: string | Record<string, string>; // String für alle Bundesländer oder Objekt mit Bundesland-Codes
  linkText?: string | Record<string, string>; // String für alle Bundesländer oder Objekt mit Bundesland-Codes
  category: string;
  priority: "high" | "medium" | "low";
}

