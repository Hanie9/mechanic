import type { Metadata } from "next";
import { RemindersDesk } from "@/components/garage/reminders-desk";

export const metadata: Metadata = { title: "یادآورها" };

export const instant = false;

export default function RemindersPage() {
  return <RemindersDesk />;
}
