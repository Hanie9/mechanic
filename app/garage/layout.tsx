import type { Metadata } from "next";
import { GarageShell } from "@/components/garage/shell";

export const metadata: Metadata = {
  title: "گاراژ",
};

export const instant = false;

export default function GarageLayout({ children }: { children: React.ReactNode }) {
  return <GarageShell>{children}</GarageShell>;
}
