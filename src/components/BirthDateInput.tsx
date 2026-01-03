"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface BirthDateInputProps {
  onDateChange: (date: Date | null) => void;
}

export function BirthDateInput({ onDateChange }: BirthDateInputProps) {
  const [dateValue, setDateValue] = useState<string>("");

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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Geburtsdatum eingeben</CardTitle>
      </CardHeader>
      <CardContent>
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
      </CardContent>
    </Card>
  );
}

