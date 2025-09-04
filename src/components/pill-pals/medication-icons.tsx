import type { MedicationType } from "@/types";
import { Pill, TestTube } from "lucide-react";
import type { LucideProps } from "lucide-react";
import React, { forwardRef, RefAttributes, ForwardRefExoticComponent } from "react";

const Capsule = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <svg
    ref={ref}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 2a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z" />
    <path d="m12 2 0 14" />
    <path d="m20 9-8 8" />
  </svg>
));
Capsule.displayName = "Capsule";


export const MedicationIcons: Record<
  MedicationType,
  ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>> | React.FC<LucideProps>
> = {
  pill: Pill,
  capsule: Capsule,
  liquid: TestTube,
};
