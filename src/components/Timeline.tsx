"use client";

import { ChecklistItem as ChecklistItemType } from "@/types/checklist";
import { ChecklistItem } from "./ChecklistItem";
import { useState } from "react";
import { Button, Timeline, TimelineItem, TimelinePoint, TimelineContent, TimelineTime, TimelineTitle, TimelineBody } from "flowbite-react";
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

export function TimelineComponent({ items, birthDate, bundesland = null }: TimelineProps) {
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
      <div className="text-center py-12 text-gray-600 dark:text-gray-400">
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
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {completedCount} von {totalCount} erledigt
          </div>
          <Button 
            onClick={handleExportCalendar}
            color="gray"
            outline
            className="inline-flex items-center gap-2"
          >
            <Calendar className="size-4" />
            In Kalender exportieren
          </Button>
        </div>
      </div>

      <Timeline>
        {timelineElements.map((element, index) => {
          if (element.type === "separator" && element.monthLabel) {
            return (
              <TimelineItem key={`separator-${index}`}>
                <TimelinePoint icon={() => (
                  <div className="flex items-center justify-center w-3 h-3 rounded-full bg-blue-600 dark:bg-blue-500 border-2 border-white dark:border-gray-800" />
                )} />
                <TimelineContent>
                  <TimelineTitle className="text-sm font-semibold text-gray-900 dark:text-white">
                    {element.monthLabel}
                  </TimelineTitle>
                </TimelineContent>
              </TimelineItem>
            );
          }

          if (element.type === "birth") {
            return (
              <TimelineItem key={`birth-${index}`}>
                <TimelinePoint icon={() => (
                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 dark:bg-blue-500 border-2 border-white dark:border-gray-800 shadow-lg">
                    <Baby className="size-3.5 text-white" />
                  </div>
                )} />
                <TimelineContent>
                  <TimelineTime className="text-blue-600 dark:text-blue-400 font-semibold">
                    🎉 Geburt - {formatDate(birthDate)}
                  </TimelineTime>
                  <TimelineTitle className="text-blue-600 dark:text-blue-400">
                    Geburt
                  </TimelineTitle>
                </TimelineContent>
              </TimelineItem>
            );
          }

          if (element.type === "event" && element.event) {
            const event = element.event;
            const dueDate = event.date;
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const isOverdue = dueDate < today && !completedItems.has(event.item.id);
            const isUpcoming = dueDate >= today;

            const getDaysUntil = () => {
              const diffTime = dueDate.getTime() - today.getTime();
              return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            };

            const daysUntil = getDaysUntil();

            return (
              <TimelineItem key={event.item.id}>
                <TimelinePoint 
                  icon={() => (
                    <div className={`flex items-center justify-center w-3 h-3 rounded-full ${
                      isOverdue 
                        ? "bg-red-500 dark:bg-red-600" 
                        : isUpcoming && daysUntil <= 7
                        ? "bg-yellow-500 dark:bg-yellow-600"
                        : "bg-gray-400 dark:bg-gray-500"
                    } border-2 border-white dark:border-gray-800`} />
                  )}
                />
                <TimelineContent>
                  <div className="mb-2">
                    <ChecklistItem
                      item={event.item}
                      birthDate={birthDate}
                      bundesland={bundesland}
                      isCompleted={completedItems.has(event.item.id)}
                      onToggleComplete={handleToggleComplete}
                    />
                  </div>
                </TimelineContent>
              </TimelineItem>
            );
          }

          return null;
        })}
      </Timeline>
    </div>
  );
}
