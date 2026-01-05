"use client";

import { useState } from "react";
import { Card, Label, TextInput, Select } from "flowbite-react";
import { BUNDESLAENDER, BundeslandCode } from "@/lib/bundeslaender";

interface BirthDateInputProps {
  onDateChange: (date: Date | null) => void;
  onBundeslandChange: (bundesland: BundeslandCode | null) => void;
}

export function BirthDateInput({ onDateChange, onBundeslandChange }: BirthDateInputProps) {
  const [dateValue, setDateValue] = useState<string>("");
  const [bundesland, setBundesland] = useState<BundeslandCode | null>(null);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setDateValue(value);
    
    if (value) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        onDateChange(date);
      } else {
        onDateChange(null);
      }
    } else {
      onDateChange(null);
    }
  };

  const handleBundeslandChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value as BundeslandCode;
    setBundesland(code || null);
    onBundeslandChange(code || null);
  };

  return (
    <Card className="w-full">
      <h5 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
        Geburtsdatum und Bundesland eingeben
      </h5>
      <div className="space-y-4">
        <div>
          <Label htmlFor="birthdate">Geburtsdatum des Babys</Label>
          <TextInput
            id="birthdate"
            type="date"
            value={dateValue}
            onChange={handleDateChange}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="bundesland">Bundesland</Label>
          <Select
            id="bundesland"
            value={bundesland || ""}
            onChange={handleBundeslandChange}
            className="mt-1"
          >
            <option value="">Bundesland auswählen</option>
            {BUNDESLAENDER.map((bundesland) => (
              <option key={bundesland.code} value={bundesland.code}>
                {bundesland.name}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </Card>
  );
}
