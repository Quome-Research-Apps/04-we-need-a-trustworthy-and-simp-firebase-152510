"use client";

import { useState, useMemo } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { Medication, AdherenceEvent } from "@/types";
import { Header } from "@/components/pill-pals/header";
import { AddMedicationDialog } from "@/components/pill-pals/add-medication-dialog";
import { EditMedicationDialog } from "@/components/pill-pals/edit-medication-dialog";
import { DailySchedule } from "@/components/pill-pals/daily-schedule";
import { AdherenceHistory } from "@/components/pill-pals/adherence-history";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [medications, setMedications] = useLocalStorage<Medication[]>("medications", []);
  const [adherence, setAdherence] = useLocalStorage<AdherenceEvent[]>("adherence", []);
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);

  const { toast } = useToast();
  const today = useMemo(() => new Date(), []);

  const handleAddMedication = (med: Omit<Medication, "id">) => {
    const newMedication = { ...med, id: crypto.randomUUID() };
    setMedications((prev) => [...prev, newMedication]);
    toast({
      title: "Medication Added",
      description: `${newMedication.name} has been added to your schedule.`,
    });
  };

  const handleEditMedication = (med: Medication) => {
    setMedications((prev) => prev.map((m) => (m.id === med.id ? med : m)));
    setEditingMedication(null);
    toast({
      title: "Medication Updated",
      description: `${med.name} has been updated.`,
    });
  };

  const handleDeleteMedication = (medicationId: string) => {
    const medName = medications.find(m => m.id === medicationId)?.name || "Medication";
    setMedications((prev) => prev.filter((m) => m.id !== medicationId));
    // Also remove associated adherence events
    setAdherence((prev) => prev.filter((a) => a.medicationId !== medicationId));
    toast({
      title: "Medication Removed",
      description: `${medName} has been removed from your schedule.`,
      variant: "destructive",
    });
  };

  const handleUpdateAdherence = (
    medicationId: string,
    medicationTimeId: string,
    status: "taken" | "skipped",
    date: string
  ) => {
    const existingEventIndex = adherence.findIndex(
      (a) =>
        a.medicationId === medicationId &&
        a.medicationTimeId === medicationTimeId &&
        a.date === date
    );

    if (existingEventIndex > -1) {
      // Update existing event (e.g., toggling)
      setAdherence((prev) =>
        prev.filter((_, index) => index !== existingEventIndex)
      );
    } else {
      // Add new event
      const newEvent: AdherenceEvent = {
        id: crypto.randomUUID(),
        medicationId,
        medicationTimeId,
        date,
        status,
        recordedAt: new Date().toISOString(),
      };
      setAdherence((prev) => [...prev, newEvent]);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <Header onAddMedication={() => setAddDialogOpen(true)} />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 lg:px-16 xl:px-24">
        <Tabs defaultValue="schedule" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-lg mx-auto">
            <TabsTrigger value="schedule" className="text-base">Daily Schedule</TabsTrigger>
            <TabsTrigger value="history" className="text-base">Adherence History</TabsTrigger>
          </TabsList>
          <TabsContent value="schedule" className="mt-6">
            <DailySchedule
              date={today}
              medications={medications}
              adherence={adherence}
              onUpdateAdherence={handleUpdateAdherence}
              onEditMedication={(med) => setEditingMedication(med)}
              onDeleteMedication={handleDeleteMedication}
            />
          </TabsContent>
          <TabsContent value="history" className="mt-6">
            <AdherenceHistory medications={medications} adherence={adherence} />
          </TabsContent>
        </Tabs>
      </main>
      
      <AddMedicationDialog
        open={isAddDialogOpen}
        onOpenChange={setAddDialogOpen}
        onAddMedication={handleAddMedication}
      />
      
      {editingMedication && (
        <EditMedicationDialog
          key={editingMedication.id}
          open={!!editingMedication}
          onOpenChange={(open) => !open && setEditingMedication(null)}
          medication={editingMedication}
          onEditMedication={handleEditMedication}
        />
      )}
    </div>
  );
}
