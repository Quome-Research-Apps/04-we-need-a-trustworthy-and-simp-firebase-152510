"use client";

import { useMemo } from "react";
import { format, parse, isBefore, isAfter, startOfToday, formatISO } from "date-fns";
import type { Medication, AdherenceEvent } from "@/types";
import { MedicationIcons } from "./medication-icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, MoreVertical, Trash2, Edit, AlertCircle, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import Image from "next/image";

interface DailyScheduleProps {
  date: Date;
  medications: Medication[];
  adherence: AdherenceEvent[];
  onUpdateAdherence: (medicationId: string, medicationTimeId: string, status: "taken" | "skipped", date: string) => void;
  onEditMedication: (med: Medication) => void;
  onDeleteMedication: (medicationId: string) => void;
}

interface ScheduledItem {
  medication: Medication;
  timeId: string;
  time: string;
  dateTime: Date;
  status: "taken" | "missed" | "upcoming";
}

export function DailySchedule({
  date,
  medications,
  adherence,
  onUpdateAdherence,
  onEditMedication,
  onDeleteMedication,
}: DailyScheduleProps) {
  const todayString = format(date, "yyyy-MM-dd");

  const scheduledItems = useMemo(() => {
    const items: ScheduledItem[] = [];
    const now = new Date();

    medications.forEach((med) => {
      med.times.forEach((t) => {
        const timeDate = parse(t.time, "HH:mm", date);
        const event = adherence.find(
          (a) => a.medicationId === med.id && a.medicationTimeId === t.id && a.date === todayString
        );

        let status: ScheduledItem["status"] = "upcoming";
        if (event) {
          status = event.status === "taken" ? "taken" : "missed";
        } else if (isBefore(timeDate, now)) {
          status = "missed";
        }

        items.push({
          medication: med,
          timeId: t.id,
          time: t.time,
          dateTime: timeDate,
          status,
        });
      });
    });
    return items.sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime());
  }, [medications, adherence, date, todayString]);

  const groupedByTime = useMemo(() => {
    return scheduledItems.reduce((acc, item) => {
      const timeFormatted = format(item.dateTime, "h:mm a");
      if (!acc[timeFormatted]) {
        acc[timeFormatted] = [];
      }
      acc[timeFormatted].push(item);
      return acc;
    }, {} as Record<string, ScheduledItem[]>);
  }, [scheduledItems]);
  
  if (medications.length === 0) {
    return (
      <Card className="w-full max-w-3xl mx-auto text-center shadow-lg">
        <CardContent className="p-8">
            <Image src="https://picsum.photos/400/300" alt="Empty pillbox" width={400} height={300} className="mx-auto rounded-lg mb-6" data-ai-hint="empty pillbox" />
            <h2 className="text-2xl font-bold font-headline mb-2">Your Pillbox is Empty</h2>
            <p className="text-muted-foreground text-lg">
              Click "Add Medication" to start building your schedule.
            </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {Object.entries(groupedByTime).map(([time, items]) => (
        <div key={time} className="relative">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center bg-card rounded-full p-2 border shadow-sm">
                <Clock className="h-6 w-6 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold font-headline">{time}</h2>
          </div>
          <div className="pl-8 mt-4 space-y-4 border-l-2 ml-6">
            {items.map((item) => {
              const Icon = MedicationIcons[item.medication.type];
              const isTaken = item.status === "taken";
              return (
                <Card key={`${item.medication.id}-${item.timeId}`} className={`transition-all duration-300 ${isTaken ? 'bg-green-50 dark:bg-green-900/20 border-accent' : ''}`}>
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className={`p-3 rounded-full ${isTaken ? 'bg-accent' : 'bg-primary/20'}`}>
                        <Icon className={`h-6 w-6 ${isTaken ? 'text-accent-foreground' : 'text-primary'}`} />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-bold text-lg">{item.medication.name}</h3>
                      <p className="text-muted-foreground">{item.medication.dosage}</p>
                      {item.medication.instructions && <p className="text-sm text-muted-foreground mt-1 italic">"{item.medication.instructions}"</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      {item.status === "upcoming" && (
                        <Button
                          variant="outline"
                          className="bg-accent text-accent-foreground hover:bg-accent/90 border-accent"
                          onClick={() => onUpdateAdherence(item.medication.id, item.timeId, "taken", todayString)}
                        >
                          <CheckCircle2 className="mr-2 h-5 w-5" /> Mark as Taken
                        </Button>
                      )}
                      {item.status === "taken" && (
                        <Button variant="ghost" className="text-muted-foreground" onClick={() => onUpdateAdherence(item.medication.id, item.timeId, "taken", todayString)}>
                          <CheckCircle2 className="mr-2 h-5 w-5 text-accent" /> Taken
                        </Button>
                      )}
                      {item.status === "missed" && (
                          <div className="flex items-center gap-2 text-destructive">
                            <AlertCircle className="h-5 w-5"/>
                            <span className="font-medium">Missed</span>
                          </div>
                      )}

                      <AlertDialog>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-5 w-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem onSelect={() => onEditMedication(item.medication)}>
                              <Edit className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            <AlertDialogTrigger asChild>
                              <DropdownMenuItem className="text-destructive focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </AlertDialogTrigger>
                          </DropdownMenuContent>
                        </DropdownMenu>
                         <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete "{item.medication.name}" and all its history. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => onDeleteMedication(item.medication.id)}>
                                  Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
