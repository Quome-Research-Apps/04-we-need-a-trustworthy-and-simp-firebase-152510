"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { suggestMedicationSchedule } from "@/ai/flows/suggest-medication-schedule";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MedicationIcons } from "./medication-icons";
import { PlusCircle, Trash2, Wand2, Loader2 } from "lucide-react";
import type { Medication, MedicationType } from "@/types";

const formSchema = z.object({
  name: z.string().min(2, "Medication name must be at least 2 characters."),
  dosage: z.string().min(1, "Dosage is required."),
  type: z.enum(["pill", "capsule", "liquid"], {
    required_error: "You need to select a medication type.",
  }),
  frequency: z.string().min(1, "Frequency is required."),
  instructions: z.string().optional(),
  times: z
    .array(
      z.object({
        id: z.string(),
        time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)."),
      })
    )
    .min(1, "At least one time is required."),
});

type AddMedicationFormValues = z.infer<typeof formSchema>;

interface AddMedicationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddMedication: (med: Omit<Medication, "id">) => void;
}

export function AddMedicationDialog({
  open,
  onOpenChange,
  onAddMedication,
}: AddMedicationDialogProps) {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState("");

  const form = useForm<AddMedicationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      dosage: "",
      type: "pill",
      frequency: "",
      instructions: "",
      times: [{ id: crypto.randomUUID(), time: "08:00" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "times",
  });

  const handleAiSuggest = async () => {
    const { name, dosage, frequency, instructions } = form.getValues();
    if (!name || !dosage || !frequency) {
      form.trigger(["name", "dosage", "frequency"]);
      return;
    }

    setIsAiLoading(true);
    setAiSuggestion("");
    try {
      const result = await suggestMedicationSchedule({
        medicationName: name,
        dosage,
        frequency,
        instructions,
      });
      setAiSuggestion(result.suggestedSchedule);

      const timeRegex = /\b([01]?[0-9]|2[0-3]):([0-5][0-9])\b/g;
      const foundTimes = result.suggestedSchedule.match(timeRegex);
      if (foundTimes) {
        // Clear existing times and add new ones
        remove();
        foundTimes.forEach(time => append({ id: crypto.randomUUID(), time }));
      }
    } catch (error) {
      console.error("AI suggestion failed:", error);
      setAiSuggestion("Could not get a suggestion. Please add times manually.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const onSubmit = (values: AddMedicationFormValues) => {
    onAddMedication({
      ...values,
      type: values.type as MedicationType,
    });
    form.reset();
    setAiSuggestion("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline">Add New Medication</DialogTitle>
          <DialogDescription>
            Fill in the details of your medication. Use the AI assistant to help with scheduling.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Medication Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Lisinopril" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dosage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dosage</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 10mg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medication Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.keys(MedicationIcons).map((type) => {
                        const Icon = MedicationIcons[type as MedicationType];
                        return (
                          <SelectItem key={type} value={type}>
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4" />
                              <span className="capitalize">{type}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequency</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Once daily, Twice daily with meals" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="instructions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Specific Instructions (optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Take with a full glass of water." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Scheduled Times</h3>
                <Button type="button" variant="outline" size="sm" onClick={handleAiSuggest} disabled={isAiLoading}>
                  {isAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                  Suggest with AI
                </Button>
              </div>
              
              {aiSuggestion && (
                 <FormDescription className="p-3 bg-muted rounded-md border">{aiSuggestion}</FormDescription>
              )}
              
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <FormField
                    key={field.id}
                    control={form.control}
                    name={`times.${index}.time`}
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-2">
                        <FormControl>
                          <Input type="time" {...field} className="w-full"/>
                        </FormControl>
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                          <Trash2 className="h-4 w-4 text-destructive"/>
                        </Button>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => append({ id: crypto.randomUUID(), time: "" })}
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Time
              </Button>
              <FormMessage>{form.formState.errors.times?.message}</FormMessage>
            </div>

            <DialogFooter>
              <Button type="submit" size="lg">Save Medication</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
