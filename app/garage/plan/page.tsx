import type { Metadata } from "next";
import { PlanDesk } from "@/components/garage/plan-desk";

export const metadata: Metadata = { title: "طرح" };

export const instant = false;

export default function PlanPage() {
  return <PlanDesk />;
}