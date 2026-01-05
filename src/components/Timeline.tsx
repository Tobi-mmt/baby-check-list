"use client";

import { ChecklistItem as ChecklistItemType } from "@/types/checklist";
import { ChecklistItem } from "./ChecklistItem";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { generateICSFile, downloadICS } from "@/lib/calendar";
import { Calendar, Baby } from "lucide-react";
import { BundeslandCode } from "@/lib/bundeslaender";

interface TimelineProps {
  items: ChecklistItemType[];
  birthDate: Date | null;
  bundesland?: BundeslandCode | null;
}

interface TimelineEvent {
  item: ChecklistItemType;
  date: Date;
  weeksFromBirth: number;
  isBeforeBirth: boolean;
}

export function Timeline({ items, birthDate, bundesland = null }: TimelineProps) {
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());

  const handleToggleComplete = (id: string) => {
    setCompletedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  if (!birthDate) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        Bitte geben Sie zuerst das Geburtsdatum ein, um die Timeline anzuzeigen.
      </div>
    );
  }

  // Berechne alle Events mit ihren Daten
  const events: TimelineEvent[] = items
    .map((item) => {
      const date = new Date(birthDate);
      let weeksFromBirth = 0;

      if (item.weeksBeforeBirth !== undefined) {
        date.setDate(date.getDate() - (item.weeksBeforeBirth * 7));
        weeksFromBirth = -item.weeksBeforeBirth;
        return { item, date, weeksFromBirth, isBeforeBirth: true };
      } else if (item.daysAfterBirth !== undefined) {
        date.setDate(date.getDate() + item.daysAfterBirth);
        weeksFromBirth = item.daysAfterBirth / 7;
        return { item, date, weeksFromBirth, isBeforeBirth: false };
      } else if (item.weeksAfterBirth !== undefined) {
        date.setDate(date.getDate() + (item.weeksAfterBirth * 7));
        weeksFromBirth = item.weeksAfterBirth;
        return { item, date, weeksFromBirth, isBeforeBirth: false };
      }
      return null;
    })
    .filter((e): e is TimelineEvent => e !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  // Gruppiere Events nach Monaten (4 Wochen = 1 Monat)
  const getMonthLabel = (weeksFromBirth: number): string | null => {
    if (weeksFromBirth < 0) {
      const monthsBefore = Math.ceil(Math.abs(weeksFromBirth) / 4);
      return `${monthsBefore}. Monat vor Geburt`;
    } else if (weeksFromBirth === 0) {
      return "Geburt";
    } else {
      const month = Math.ceil(weeksFromBirth / 4);
      return `${month}. Monat`;
    }
  };

  // Erstelle Timeline-Elemente mit Monats-Separatoren und Geburts-Marker
  interface TimelineElement {
    type: "separator" | "birth" | "event";
    monthLabel?: string | null;
    event?: TimelineEvent;
  }

  const timelineElements: TimelineElement[] = [];
  let lastMonth: string | null = null;
  let birthMarkerAdded = false;

  events.forEach((event) => {
    const monthLabel = getMonthLabel(event.weeksFromBirth);
    
    // Füge Geburts-Marker hinzu, wenn wir von vor der Geburt zu nach der Geburt wechseln
    if (!birthMarkerAdded && event.weeksFromBirth >= 0 && lastMonth !== null && 
        events.find(e => e.weeksFromBirth < 0)) {
      timelineElements.push({ type: "birth" });
      birthMarkerAdded = true;
    }

    // Füge Monats-Separator hinzu, wenn sich der Monat ändert
    if (monthLabel !== lastMonth && monthLabel !== null && monthLabel !== "Geburt") {
      timelineElements.push({ type: "separator", monthLabel });
      lastMonth = monthLabel;
    }

    // Füge Event hinzu
    timelineElements.push({ type: "event", event });

    // Wenn es die Geburt ist, markiere das
    if (monthLabel === "Geburt" && !birthMarkerAdded) {
      birthMarkerAdded = true;
    }
  });

  // Füge Geburts-Marker am Anfang hinzu, falls alle Events nach der Geburt sind
  if (events.length > 0 && events[0].weeksFromBirth >= 0 && !birthMarkerAdded) {
    timelineElements.unshift({ type: "birth" });
  }

  const completedCount = completedItems.size;
  const totalCount = items.length;

  const handleExportCalendar = () => {
    if (!birthDate) return;
    
    const icsContent = generateICSFile(items, birthDate);
    const filename = `baby-checklist-${birthDate.toISOString().split('T')[0]}.ics`;
    downloadICS(icsContent, filename);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-2xl font-bold">Timeline</h2>
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground">
            {completedCount} von {totalCount} erledigt
          </div>
          <Button 
            onClick={handleExportCalendar}
            variant="outline"
            className="gap-2"
          >
            <Calendar className="size-4" />
            In Kalender exportieren
          </Button>
        </div>
      </div>

      <div className="relative">
        {/* Vertikale Linie */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border" />

        <div className="space-y-8">
          {timelineElements.map((element, index) => {
            if (element.type === "separator" && element.monthLabel) {
              return (
                <div key={`separator-${index}`} className="relative">
                  <div className="absolute left-8 top-1/2 -translate-y-1/2 w-16 h-0.5 bg-border" />
                  <div className="absolute left-7 top-1/2 -translate-y-1/2 size-3 rounded-full bg-primary border-2 border-background z-10" />
                  <div className="ml-24">
                    <div className="inline-block px-4 py-2 bg-muted rounded-lg border">
                      <span className="text-sm font-semibold text-foreground">
                        {element.monthLabel}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

            if (element.type === "birth") {
              return (
                <div key={`birth-${index}`} className="relative">
                  <div className="absolute left-8 top-1/2 -translate-y-1/2 w-16 h-0.5 bg-border" />
                  <div className="absolute left-7 top-1/2 -translate-y-1/2 size-3 rounded-full bg-primary border-2 border-background z-10 flex items-center justify-center shadow-lg">
                    <Baby className="size-3.5 text-primary-foreground" />
                  </div>
                  <div className="ml-24">
                    <div className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg shadow-sm">
                      <span className="text-sm font-semibold">
                        🎉 Geburt
                      </span>
                      <span className="ml-2 text-xs opacity-90">
                        {formatDate(birthDate)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

            if (element.type === "event" && element.event) {
              return (
                <div key={element.event.item.id} className="relative ml-24">
                  {/* Verbindungslinie zum Zeitstrahl */}
                  <div className="absolute -left-16 top-6 w-16 h-0.5 bg-border" />
                  <div className="absolute -left-17 top-5 size-3 rounded-full bg-muted-foreground border-2 border-background" />
                  
                  <ChecklistItem
                    item={element.event.item}
                    birthDate={birthDate}
                    bundesland={bundesland}
                    isCompleted={completedItems.has(element.event.item.id)}
                    onToggleComplete={handleToggleComplete}
                  />
                </div>
              );
            }

            return null;
          })}
        </div>
      </div>
    </div>
  );
}

