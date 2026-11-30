"use client";

import { AdminStatsDesk } from "@/components/garage/admin-stats-desk";
import { HomeDesk } from "@/components/garage/home-desk";
import { useGarage } from "@/lib/store";

export function GarageHomeGate() {
  const { ready, isAdmin } = useGarage();
  if (!ready) return null;
  return isAdmin ? <AdminStatsDesk /> : <HomeDesk />;
}
