"use client";

import { ChecklistItem as ChecklistItemType } from "@/types/checklist";
import { Card, Badge, Button } from "flowbite-react";
import { ExternalLink } from "lucide-react";
import { BundeslandCode, getLinkForBundesland, getLinkTextForBundesland } from "@/lib/bundeslaender";

interface ChecklistItemProps {
  item: ChecklistItemType;
  birthDate: Date;
  bundesland?: BundeslandCode | null;
  isCompleted?: boolean;
  onToggleComplete?: (id: string) => void;
}

export function ChecklistItem({ 
  item, 
  birthDate,
  bundesland = null,
  isCompleted = false,
  onToggleComplete 
}: ChecklistItemProps) {
  const calculateDueDate = () => {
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
  };

  const dueDate = calculateDueDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const isOverdue = dueDate && dueDate < today && !isCompleted;
  const isUpcoming = dueDate && dueDate >= today;

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getDaysUntil = () => {
    if (!dueDate) return null;
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntil = getDaysUntil();
  const priorityColors = {
    high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    low: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  };

  const getTextColor = () => {
    if (isOverdue && !isCompleted) return "text-red-600 dark:text-red-400 font-bold";
    if (isUpcoming && !isCompleted) return "text-green-600 dark:text-green-400";
    return "";
  };

  return (
    <Card 
      className={`transition-all ${isCompleted ? "opacity-60" : ""} ${isOverdue && !isCompleted ? "border-red-500 border-2" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <h5 className={`text-lg font-semibold ${isCompleted ? "line-through" : ""}`}>
              {item.title}
            </h5>
            <Badge color={item.priority === "high" ? "failure" : item.priority === "medium" ? "warning" : "info"} className={priorityColors[item.priority]}>
              {item.priority}
            </Badge>
            <Badge color="gray">
              {item.category}
            </Badge>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            {item.description}
          </p>
        </div>
        {onToggleComplete && (
          <input
            type="checkbox"
            checked={isCompleted}
            onChange={() => onToggleComplete(item.id)}
            className="w-5 h-5 cursor-pointer mt-1"
          />
        )}
      </div>
      <div className="space-y-2">
        {dueDate && (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium">Fälligkeitsdatum:</span>
            <span className={getTextColor()}>
              {formatDate(dueDate)}
            </span>
            {daysUntil !== null && !isCompleted && (
              <span className={`text-xs ${
                isOverdue 
                  ? "text-red-600 dark:text-red-400 font-bold"
                  : isUpcoming && daysUntil <= 7
                  ? "text-yellow-600 dark:text-yellow-400"
                  : "text-gray-600 dark:text-gray-400"
              }`}>
                {isOverdue 
                  ? `(Überfällig um ${Math.abs(daysUntil)} Tag${Math.abs(daysUntil) !== 1 ? "e" : ""})`
                  : daysUntil === 0
                  ? "(Heute)"
                  : daysUntil === 1
                  ? "(Morgen)"
                  : `(in ${daysUntil} Tagen)`
                }
              </span>
            )}
          </div>
        )}
        {item.requiresDocument && (
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium">Benötigte Dokumente:</span> {item.requiresDocument}
          </div>
        )}
        {item.weeksBeforeBirth !== undefined && (
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium">Zeitpunkt:</span> {item.weeksBeforeBirth} Woche{item.weeksBeforeBirth !== 1 ? "n" : ""} vor Geburt
          </div>
        )}
        {item.weeksAfterBirth !== undefined && (
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium">Zeitpunkt:</span> {item.weeksAfterBirth} Woche{item.weeksAfterBirth !== 1 ? "n" : ""} nach Geburt
          </div>
        )}
        {item.daysAfterBirth !== undefined && (
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium">Zeitpunkt:</span> {item.daysAfterBirth} Tag{item.daysAfterBirth !== 1 ? "e" : ""} nach Geburt
          </div>
        )}
        {(() => {
          const link = getLinkForBundesland(item.link, bundesland);
          const linkText = getLinkTextForBundesland(item.linkText, bundesland);
          
          if (!link) return null;
          
          return (
            <div className="pt-2">
              <Button
                color="gray"
                outline
                size="sm"
                as="a"
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-2"
              >
                <ExternalLink className="size-3" />
                {linkText || "Zum Formular"}
              </Button>
            </div>
          );
        })()}
      </div>
    </Card>
  );
}
