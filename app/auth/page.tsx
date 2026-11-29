import type { Metadata } from "next";
import { AuthFlow } from "@/components/auth-flow";

export const metadata: Metadata = {
  title: "ورود به گاراژه",
  description: "ورود و ثبت‌نام گاراژه با شماره موبایل و کد یک‌بارمصرف.",
};

export default function AuthPage() {
  return <AuthFlow />;
}
