"use client";

import { useState } from "react";
import { BirthDateInput } from "@/components/BirthDateInput";
import { ChecklistList } from "@/components/ChecklistList";
import checklistData from "@/data/checklist.json";
import { ChecklistItem } from "@/types/checklist";

export default function Home() {
  const [birthDate, setBirthDate] = useState<Date | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto max-w-4xl px-4 py-8 md:px-6 md:py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Baby Checkliste</h1>
          <p className="text-muted-foreground">
            Verwalten Sie alle wichtigen Termine und Aufgaben nach der Geburt Ihres Babys
          </p>
        </div>
        
        <div className="space-y-8">
          <BirthDateInput onDateChange={setBirthDate} />
          <ChecklistList 
            items={checklistData as ChecklistItem[]} 
            birthDate={birthDate}
          />
        </div>
      </main>
    </div>
  );
}
