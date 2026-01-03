export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  weeksAfterBirth?: number;
  daysAfterBirth?: number;
  weeksBeforeBirth?: number;
  requiresDocument?: string;
  link?: string;
  linkText?: string;
  category: string;
  priority: "high" | "medium" | "low";
}

