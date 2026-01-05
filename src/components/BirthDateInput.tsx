"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BUNDESLAENDER, BundeslandCode } from "@/lib/bundeslaender";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

  const handleBundeslandChange = (value: string) => {
    const code = value as BundeslandCode;
    setBundesland(code);
    onBundeslandChange(code);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Geburtsdatum und Bundesland eingeben</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="birthdate">Geburtsdatum des Babys</Label>
            <Input
              id="birthdate"
              type="date"
              value={dateValue}
              onChange={handleDateChange}
              className="w-full"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bundesland">Bundesland</Label>
            <Select value={bundesland || undefined} onValueChange={handleBundeslandChange}>
              <SelectTrigger id="bundesland" className="w-full">
                <SelectValue placeholder="Bundesland auswählen" />
              </SelectTrigger>
              <SelectContent>
                {BUNDESLAENDER.map((bundesland) => (
                  <SelectItem key={bundesland.code} value={bundesland.code}>
                    {bundesland.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
