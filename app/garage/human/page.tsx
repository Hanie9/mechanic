import type { Metadata } from "next";
import { HumanDesk } from "@/components/garage/human-desk";

export const metadata: Metadata = { title: "پشتیبانی انسانی" };

export const instant = false;

export default function HumanPage() {
  return <HumanDesk />;
}
