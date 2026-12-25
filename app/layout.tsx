import type { Metadata } from "next";
import { BookingCartProvider } from "./booking-cart";
import "./globals.css";

export const metadata: Metadata = {
  title: "شهرنما | اجاره بیلبورد و استرابورد",
  description: "موقعیت، وضعیت و هزینه اجاره بیلبورد و استرابورد در ایران را روی نقشه شهرنما بررسی کنید.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth">
      <body>
        <BookingCartProvider>{children}</BookingCartProvider>
      </body>
    </html>
  );
}
