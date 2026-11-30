import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminChatDesk } from "@/components/garage/admin-chat-desk";

export const metadata: Metadata = { title: "چت پشتیبانی" };

export const instant = false;

async function AdminChatFromParams({ params }: { params: Promise<{ phone: string }> }) {
  const { phone } = await params;
  return <AdminChatDesk phone={decodeURIComponent(phone)} />;
}

export default function AdminSupportChatPage({
  params,
}: {
  params: Promise<{ phone: string }>;
}) {
  return (
    <Suspense fallback={<div className="loader">باز کردن گفتگو…</div>}>
      <AdminChatFromParams params={params} />
    </Suspense>
  );
}
