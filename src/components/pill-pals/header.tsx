"use client";

import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onAddMedication: () => void;
}

export function Header({ onAddMedication }: HeaderProps) {
  return (
    <header className="flex items-center justify-between p-4 border-b bg-card shadow-sm">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="hsl(var(--primary-foreground))"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
            >
                <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" />
                <path d="M12 12 8 16" />
                <path d="m12 12 4 4" />
                <path d="M12 12v-4" />
            </svg>
        </div>
        <h1 className="text-2xl font-bold text-foreground font-headline">
          PillPals
        </h1>
      </div>
      <Button onClick={onAddMedication} size="lg" className="text-base">
        <PlusCircle className="mr-2 h-5 w-5" />
        Add Medication
      </Button>
    </header>
  );
}
