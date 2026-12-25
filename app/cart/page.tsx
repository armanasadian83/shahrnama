import type { Metadata } from "next";
import Cart from "./cart";

export const metadata: Metadata = {
  title: "شهرنما | سبد خرید",
  description: "مشاهده سازه‌های انتخاب‌شده و تکمیل درخواست رزرو در شهرنما.",
};

export default function CartPage() {
  return <Cart />;
}
