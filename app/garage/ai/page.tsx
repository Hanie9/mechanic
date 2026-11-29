import type { Metadata } from "next";
import { AiDesk } from "@/components/garage/ai-desk";

export const metadata: Metadata = { title: "پشتیبانی هوشمند" };

export const instant = false;

export default function AiPage() {
  return <AiDesk />;
}
