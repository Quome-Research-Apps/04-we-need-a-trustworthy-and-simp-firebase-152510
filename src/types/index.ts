export type MedicationType = "pill" | "capsule" | "liquid";

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  times: { id: string; time: string }[];
  instructions?: string;
  type: MedicationType;
}

export interface AdherenceEvent {
  id: string;
  medicationId: string;
  medicationTimeId: string;
  date: string; // YYYY-MM-DD
  status: "taken" | "skipped";
  recordedAt: string; // ISO string
}
