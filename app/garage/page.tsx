import type { Metadata } from "next";
import { GarageHomeGate } from "@/components/garage/garage-home-gate";

export const metadata: Metadata = { title: "گاراژ" };

export const instant = false;

export default function GarageHomePage() {
  return <GarageHomeGate />;
}
