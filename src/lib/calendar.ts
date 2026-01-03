import { ChecklistItem } from "@/types/checklist";

/**
 * Formatiert ein Datum im iCalendar Format (YYYYMMDDTHHmmssZ)
 */
function formatDateForICS(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}T000000Z`;
}

/**
 * Escaped Text für iCalendar Format
 */
function escapeICS(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/**
 * Berechnet das Fälligkeitsdatum für ein Checklist-Item
 */
function calculateDueDate(item: ChecklistItem, birthDate: Date): Date | null {
  const dueDate = new Date(birthDate);
  
  if (item.weeksBeforeBirth !== undefined) {
    dueDate.setDate(dueDate.getDate() - (item.weeksBeforeBirth * 7));
  } else if (item.daysAfterBirth !== undefined) {
    dueDate.setDate(dueDate.getDate() + item.daysAfterBirth);
  } else if (item.weeksAfterBirth !== undefined) {
    dueDate.setDate(dueDate.getDate() + (item.weeksAfterBirth * 7));
  } else {
    return null;
  }
  
  return dueDate;
}

/**
 * Erstellt eine .ics Datei mit allen Checklist-Terminen
 */
export function generateICSFile(items: ChecklistItem[], birthDate: Date): string {
  const now = new Date();
  const nowFormatted = formatDateForICS(now);
  
  let icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Baby Checklist//DE//",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  items.forEach((item) => {
    const dueDate = calculateDueDate(item, birthDate);
    if (!dueDate) return;

    const startDate = formatDateForICS(dueDate);
    const endDate = formatDateForICS(new Date(dueDate.getTime() + 60 * 60 * 1000)); // 1 Stunde später

    const description = [
      item.description,
      item.requiresDocument ? `Benötigte Dokumente: ${item.requiresDocument}` : "",
      `Kategorie: ${item.category}`,
      `Priorität: ${item.priority}`,
    ]
      .filter(Boolean)
      .join("\\n");

    icsContent.push(
      "BEGIN:VEVENT",
      `UID:${item.id}-${birthDate.getTime()}@baby-checklist`,
      `DTSTAMP:${nowFormatted}`,
      `DTSTART:${startDate}`,
      `DTEND:${endDate}`,
      `SUMMARY:${escapeICS(item.title)}`,
      `DESCRIPTION:${escapeICS(description)}`,
      `CATEGORIES:${escapeICS(item.category)}`,
      "STATUS:CONFIRMED",
      "SEQUENCE:0",
      "END:VEVENT"
    );
  });

  icsContent.push("END:VCALENDAR");

  return icsContent.join("\r\n");
}

/**
 * Lädt eine .ics Datei herunter
 */
export function downloadICS(icsContent: string, filename: string = "baby-checklist.ics") {
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

