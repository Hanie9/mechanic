import type { Metadata } from "next";
import { CarsDesk } from "@/components/garage/cars-desk";

export const metadata: Metadata = { title: "خودروها" };

export const instant = false;

export default function CarsPage() {
  return <CarsDesk />;
}
