"use client";

import { ChecklistItem as ChecklistItemType } from "@/types/checklist";
import { ChecklistItem } from "./ChecklistItem";
import { useState } from "react";
import { Button } from "flowbite-react";
import { generateICSFile, downloadICS } from "@/lib/calendar";
import { Calendar } from "lucide-react";

interface ChecklistListProps {
  items: ChecklistItemType[];
  birthDate: Date | null;
}

export function ChecklistList({ items, birthDate }: ChecklistListProps) {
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
        Bitte geben Sie zuerst das Geburtsdatum ein, um die Checkliste anzuzeigen.
      </div>
    );
  }

  // Sortiere Items: zuerst nach Fälligkeitsdatum, dann nach Priorität
  const sortedItems = [...items].sort((a, b) => {
    const getDueDate = (item: ChecklistItemType) => {
      const date = new Date(birthDate);
      if (item.weeksBeforeBirth !== undefined) {
        date.setDate(date.getDate() - (item.weeksBeforeBirth * 7));
      } else if (item.daysAfterBirth !== undefined) {
        date.setDate(date.getDate() + item.daysAfterBirth);
      } else if (item.weeksAfterBirth !== undefined) {
        date.setDate(date.getDate() + (item.weeksAfterBirth * 7));
      } else {
        return new Date(0); // Items ohne Datum ans Ende
      }
      return date;
    };

    const dateA = getDueDate(a);
    const dateB = getDueDate(b);
    
    // Zuerst nach Fälligkeitsdatum sortieren
    if (dateA.getTime() !== dateB.getTime()) {
      return dateA.getTime() - dateB.getTime();
    }
    
    // Dann nach Priorität
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const completedCount = completedItems.size;
  const totalCount = items.length;

  const handleExportCalendar = () => {
    if (!birthDate) return;
    
    const icsContent = generateICSFile(items, birthDate);
    const filename = `baby-checklist-${birthDate.toISOString().split('T')[0]}.ics`;
    downloadICS(icsContent, filename);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-2xl font-bold">Checkliste</h2>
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
      <div className="space-y-4">
        {sortedItems.map((item) => (
          <ChecklistItem
            key={item.id}
            item={item}
            birthDate={birthDate}
            isCompleted={completedItems.has(item.id)}
            onToggleComplete={handleToggleComplete}
          />
        ))}
      </div>
    </div>
  );
}

