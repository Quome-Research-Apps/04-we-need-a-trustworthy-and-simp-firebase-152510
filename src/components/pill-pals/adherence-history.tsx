"use client";

import { useMemo } from "react";
import { format, parseISO } from "date-fns";
import type { Medication, AdherenceEvent } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle } from "lucide-react";
import Image from "next/image";

interface AdherenceHistoryProps {
  medications: Medication[];
  adherence: AdherenceEvent[];
}

interface HistoryItem {
  event: AdherenceEvent;
  medication?: Medication;
  time?: string;
}

export function AdherenceHistory({ medications, adherence }: AdherenceHistoryProps) {
  const groupedHistory = useMemo(() => {
    const medicationMap = new Map(medications.map((m) => [m.id, m]));
    const historyItems: HistoryItem[] = adherence.map((event) => {
      const medication = medicationMap.get(event.medicationId);
      const time = medication?.times.find((t) => t.id === event.medicationTimeId)?.time;
      return { event, medication, time };
    });

    return historyItems
      .sort((a, b) => new Date(b.event.recordedAt).getTime() - new Date(a.event.recordedAt).getTime())
      .reduce((acc, item) => {
        const dateKey = format(parseISO(item.event.recordedAt), "yyyy-MM-dd");
        if (!acc[dateKey]) {
          acc[dateKey] = [];
        }
        acc[dateKey].push(item);
        return acc;
      }, {} as Record<string, HistoryItem[]>);
  }, [adherence, medications]);

  const sortedDates = Object.keys(groupedHistory).sort((a, b) => b.localeCompare(a));
  
  if (adherence.length === 0) {
    return (
      <Card className="w-full max-w-3xl mx-auto text-center shadow-lg">
        <CardContent className="p-8">
            <Image src="https://picsum.photos/400/250" alt="Calendar" width={400} height={250} className="mx-auto rounded-lg mb-6" data-ai-hint="calendar history" />
            <h2 className="text-2xl font-bold font-headline mb-2">No History Yet</h2>
            <p className="text-muted-foreground text-lg">
              As you take or skip medications, your adherence history will appear here.
            </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {sortedDates.map((date) => (
        <Card key={date} className="shadow-md">
          <CardHeader>
            <CardTitle className="text-xl font-headline">
              {format(parseISO(date), "EEEE, MMMM d, yyyy")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {groupedHistory[date].map(({ event, medication, time }) => (
                <li
                  key={event.id}
                  className="flex items-center justify-between p-3 bg-card rounded-lg border"
                >
                  <div className="flex-grow">
                    <p className="font-semibold text-base">
                      {medication?.name || "Unknown Medication"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {medication?.dosage}
                      {time && ` at ${format(parseISO(`${date}T${time}`), "h:mm a")}`}
                    </p>
                  </div>
                  {event.status === "taken" ? (
                    <div className="flex items-center gap-2 text-accent-foreground bg-accent/80 px-3 py-1 rounded-full text-sm">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Taken</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-destructive bg-destructive/10 px-3 py-1 rounded-full text-sm">
                      <XCircle className="h-4 w-4" />
                      <span>Skipped</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
