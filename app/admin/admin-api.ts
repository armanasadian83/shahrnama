import { ApiError, type ListingDraft, type ReviewStatus } from "../api-client";

export type ListingInput = Omit<ListingDraft, "promotion"> & { promotion?: ListingDraft["promotion"] | null };

export const reviewLabels: Record<ReviewStatus, string> = {
  pending: "در انتظار بررسی",
  published: "منتشر شده",
  rejected: "رد شده",
};

const errorMessages: Record<number, string> = {
  400: "اطلاعات فرم معتبر نیست. لطفاً فیلدها را بررسی کنید.",
  401: "ورود ناموفق بود یا نشست شما پایان یافته است.",
  403: "این عملیات به دسترسی مدیر نیاز دارد.",
  404: "این مورد دیگر در دسترس نیست.",
  409: "این تغییر با اطلاعات ثبت‌شده تداخل دارد.",
  429: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
};

export function adminErrorMessage(error: unknown) {
  return error instanceof ApiError ? errorMessages[error.status] ?? "سرور در دسترس نیست. لطفاً دوباره تلاش کنید." : "سرور در دسترس نیست. لطفاً دوباره تلاش کنید.";
}

export const persianDate = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" });
