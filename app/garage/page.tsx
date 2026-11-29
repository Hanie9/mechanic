import type { Metadata } from "next";
import { HomeDesk } from "@/components/garage/home-desk";

export const metadata: Metadata = { title: "گاراژ" };

export const instant = false;

export default function GarageHomePage() {
  return <HomeDesk />;
}
