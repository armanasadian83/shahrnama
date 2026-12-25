import type { Metadata } from "next";
import { Suspense } from "react";
import AccountDashboard, { DashboardLoading } from "./account-dashboard";
import "./account.css";

export const metadata: Metadata = {
  title: "حساب من | شهرنما",
  description: "پنل کاربری شهرنما برای مدیریت حساب، سفارش‌ها و سازه‌های تبلیغاتی.",
};

export default function AccountPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AccountDashboard />
    </Suspense>
  );
}
