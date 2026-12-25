import type { Metadata } from "next";
import { Suspense } from "react";
import MapExplorer from "./map-explorer";

export const metadata: Metadata = {
  title: "شهرنما | نقشه سازه‌های تبلیغاتی ایران",
  description: "بیلبوردها و استرابوردهای ایران را روی نقشه پیدا کنید، قیمت اجاره را ببینید و سازه دلخواهتان را انتخاب کنید.",
};

export default function MapPage() {
  return (
    <Suspense fallback={<main className="map-explorer" aria-label="نقشه سازه‌های تبلیغاتی ایران" />}>
      <MapExplorer />
    </Suspense>
  );
}
