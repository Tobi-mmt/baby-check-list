"use client";

import { ChecklistItem as ChecklistItemType } from "@/types/checklist";
import { Card, Badge, Button } from "flowbite-react";
import { ExternalLink, FileText, CheckCircle2 } from "lucide-react";
import { BundeslandCode, getLinkForBundesland, getLinkTextForBundesland } from "@/lib/bundeslaender";
import { formatDistanceToNow } from "date-fns";
import { de } from "date-fns/locale";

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
  
  // Bestimme ob Termin in den nächsten 2 Wochen ist (14 Tage)
  const isUpcomingSoon = dueDate && daysUntil !== null && daysUntil >= 0 && daysUntil <= 14 && !isCompleted;

  // Farben basierend auf Fälligkeitsdatum
  const getCardConfig = () => {
    if (isOverdue && !isCompleted) {
      return {
        gradient: "from-red-500 to-pink-600",
        bg: "bg-red-50 dark:bg-red-900/20",
        border: "border-red-200 dark:border-red-800",
        badge: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      };
    } else if (isUpcomingSoon) {
      return {
        gradient: "from-yellow-500 to-orange-500",
        bg: "bg-yellow-50 dark:bg-yellow-900/20",
        border: "border-yellow-200 dark:border-yellow-800",
        badge: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      };
    } else {
      // Kein farbiger Hintergrund
      return {
        gradient: "from-gray-400 to-gray-500",
        bg: "",
        border: "border-gray-200 dark:border-gray-700",
        badge: item.priority === "high" 
          ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
          : item.priority === "medium"
          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
          : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      };
    }
  };

  const config = getCardConfig();
  
  // Kategorie-Icons
  const categoryIcons: Record<string, React.ReactNode> = {
    "Vor der Geburt": "🤰",
    "Geburt": "👶",
    "So bald Zuhause": "🏠",
    "In den ersten 2 Monaten": "📅",
    "In den ersten 6 Monaten": "📆",
    "Behörden": "🏛️",
    "Versicherung": "🛡️",
    "Gesundheit": "🏥",
    "Betreuung": "👨‍👩‍👧",
    "Finanzen": "💰",
  };

  const categoryIcon = categoryIcons[item.category] || "📋";

  return (
    <Card 
      className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl ${
        isCompleted ? "opacity-60" : ""
      } ${
        isOverdue && !isCompleted 
          ? `border-2 border-red-500 dark:border-red-600 ${config.bg}` 
          : isUpcomingSoon
          ? `${config.border} ${config.bg}`
          : `${config.border}`
      }`}
    >
      {/* Gradient-Akzent oben */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${config.gradient}`} />
      
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
           {/* Badges */}
           <div className="flex items-center gap-2 flex-wrap mb-4">
            <Badge color={item.priority === "high" ? "failure" : item.priority === "medium" ? "warning" : "info"} className={
               item.priority === "high"
                ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                : item.priority === "medium"
                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
            }>
              {item.priority === "high" ? "Hoch" : item.priority === "medium" ? "Mittel" : "Niedrig"}
            </Badge>
            {dueDate && (
              <Badge 
                color={isOverdue && !isCompleted ? "failure" : isUpcoming && daysUntil !== null && daysUntil <= 7 ? "warning" : "info"}
                className={
                  isOverdue && !isCompleted
                    ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                    : isUpcoming && daysUntil !== null && daysUntil <= 7
                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                    : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                }
              >
                {formatDistanceToNow(dueDate, { addSuffix: true, locale: de })}
              </Badge>
            )}
          </div>

          {/* Header mit Icon und Titel */}
          <div className="flex items-start gap-3 mb-3">
            <div className={`text-3xl flex-shrink-0 ${isCompleted ? "opacity-50" : ""}`}>
              {categoryIcon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <h5 className={`text-lg font-bold ${isCompleted ? "line-through opacity-60" : "text-gray-900 dark:text-white"}`}>
                  {item.title}
                </h5>
                {isCompleted && (
                  <CheckCircle2 className="size-5 text-green-500" />
                )}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                {item.description}
              </p>
            </div>
          </div>

         

          {/* Informationen */}
          <div className="space-y-2">
           

            {item.requiresDocument && (
              <div className="flex items-start gap-2 text-sm p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
                <FileText className="size-4 text-purple-600 dark:text-purple-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-purple-700 dark:text-purple-300">Benötigte Dokumente:</span>
                  <span className="text-purple-600 dark:text-purple-400 ml-1">{item.requiresDocument}</span>
                </div>
              </div>
            )}

            {(() => {
              const link = getLinkForBundesland(item.link, bundesland);
              const linkText = getLinkTextForBundesland(item.linkText, bundesland);
              
              if (!link) return null;
              
              return (
                <div className="pt-2">
                  <Button
                    color="purple"
                    size="sm"
                    as="a"
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                  >
                    <ExternalLink className="size-4" />
                    {linkText || "Zum Formular"}
                  </Button>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Checkbox */}
        {onToggleComplete && (
          <div className="flex-shrink-0">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={() => onToggleComplete(item.id)}
                className="sr-only peer"
              />
              <div className={`relative w-11 h-11 rounded-full border-2 transition-all ${
                isCompleted 
                  ? "bg-green-500 border-green-500 dark:bg-green-600 dark:border-green-600" 
                  : "bg-gray-200 border-gray-300 dark:bg-gray-700 dark:border-gray-600 peer-hover:border-gray-400"
              }`}>
                {isCompleted && (
                  <CheckCircle2 className="absolute inset-0 m-auto size-6 text-white" />
                )}
              </div>
            </label>
          </div>
        )}
      </div>
    </Card>
  );
}
