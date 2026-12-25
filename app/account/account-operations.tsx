"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { apiRequest, ApiError, type ListingDraft, type ManagedListing, type ReviewStatus } from "../api-client";
import { normalizeDigits } from "../booking-auth";
import { Icon } from "../icons";
import { provinces } from "../location-data";
import { formatLabels, media } from "../listings";
import type { Ticket } from "./dashboard-types";
import "./account-operations.css";

type TicketDraft = Omit<Ticket, "id" | "createdAt">;
type Feedback = { message: string; error?: boolean };

const recordDate = new Intl.DateTimeFormat("fa-IR", { dateStyle: "long" });

const campaigns = [
  {
    title: "تبلیغات در مسیرهای پرتردد",
    caption: "بیلبوردهای بزرگراهی برای معرفی برند در مسیرهای شلوغ شهری.",
    image: media.billboard,
    discount: "۱۰٪",
    code: "SHAHR10",
  },
  {
    title: "دیده‌شدن در محله‌های پررفت‌وآمد",
    caption: "استرابوردهای معابر شهری برای کمپین‌های محلی و منطقه‌ای.",
    image: media.straboard,
    discount: "۱۵٪",
    code: "LOCAL15",
  },
] as const;

function fieldValue(fields: FormData, name: string) {
  return String(fields.get(name) ?? "").trim();
}

function FormFeedback({ feedback }: { feedback: Feedback | null }) {
  if (!feedback) return null;

  return (
    <p
      className="account-operations__feedback"
      data-error={Boolean(feedback.error)}
      role={feedback.error ? "alert" : "status"}
    >
      {feedback.message}
    </p>
  );
}

export function SupportPanel({
  tickets,
  onCreate,
}: {
  tickets: Ticket[];
  onCreate: (draft: TicketDraft) => void;
}) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  function submitTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const subject = fieldValue(fields, "subject");
    const message = fieldValue(fields, "message");

    if (!subject || !message) {
      setFeedback({ message: "موضوع و متن درخواست را وارد کنید.", error: true });
      return;
    }

    onCreate({ subject, message });
    form.reset();
    setFeedback({ message: "تیکت ثبت شد و در فهرست درخواست‌ها قرار گرفت." });
  }

  return (
    <div className="account-operations account-operations--split">
      <section className="account-operations__card" aria-labelledby="create-ticket-heading">
        <h2 id="create-ticket-heading">ثبت تیکت</h2>
        <form className="account-operations__form" onSubmit={submitTicket}>
          <div className="account-operations__field">
            <label htmlFor="support-subject">موضوع تیکت</label>
            <input id="support-subject" name="subject" required maxLength={100} />
          </div>
          <div className="account-operations__field">
            <label htmlFor="support-message">متن درخواست</label>
            <textarea id="support-message" name="message" rows={4} required maxLength={1500} />
          </div>
          <button type="submit" className="button button-green account-operations__submit">
            <Icon name="mail" size={18} />
            ثبت درخواست پشتیبانی
          </button>
          <FormFeedback feedback={feedback} />
        </form>
      </section>
      <section className="account-operations__card" aria-labelledby="tickets-heading">
        <h2 id="tickets-heading">تیکت‌های من</h2>
        {tickets.length ? (
          <ul className="account-operations__records">
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <details className="account-operations__ticket">
                  <summary>
                    <span className="account-operations__record-main">
                      <strong>{ticket.subject}</strong>
                      <time dateTime={ticket.createdAt}>{recordDate.format(new Date(ticket.createdAt))}</time>
                    </span>
                    <span className="account-operations__status">در انتظار بررسی</span>
                    <Icon name="down" size={16} />
                  </summary>
                  <p>{ticket.message}</p>
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <p className="account-operations__empty">تیکتی ثبت نشده است.</p>
        )}
      </section>
    </div>
  );
}

export function CampaignPanel() {
  const [feedback, setFeedback] = useState<{ code: string; message: string } | null>(null);

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback({ code, message: "کد کپی شد" });
    } catch {
      setFeedback({ code, message: "برای کپی، کد را انتخاب کنید." });
    }
  }

  return (
    <div className="account-operations">
      <section className="account-operations__card" aria-labelledby="campaigns-heading">
        <h2 id="campaigns-heading">کمپین‌های تبلیغاتی</h2>
        <div className="account-operations__campaigns">
          {campaigns.map((campaign) => (
            <article key={campaign.code} className="account-operations__campaign">
              <div className="account-operations__campaign-photo">
                <Image src={campaign.image} alt="" fill unoptimized />
              </div>
              <div className="account-operations__campaign-copy">
                <h3>{campaign.title}</h3>
                <p>{campaign.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="account-operations__card" aria-labelledby="discounts-heading">
        <div className="account-operations__card-heading">
          <h2 id="discounts-heading">کدهای تخفیف</h2>
          <span className="account-operations__quiet">کدهای نمایشی</span>
        </div>
        <ul className="account-operations__discounts">
          {campaigns.map((campaign) => (
            <li key={campaign.code} className="account-operations__discount">
              <div className="account-operations__record-main">
                <strong>{campaign.discount} تخفیف</strong>
                <span>{campaign.title}</span>
              </div>
              <code dir="ltr">{campaign.code}</code>
              <button
                type="button"
                className="button account-operations__copy"
                aria-label={"کپی کد " + campaign.code}
                onClick={() => void copyCode(campaign.code)}
              >
                کپی کد
              </button>
            </li>
          ))}
        </ul>
        <p className="account-operations__copy-feedback" role="status">
          {feedback && <><bdi>{feedback.code}</bdi> · {feedback.message}</>}
        </p>
      </section>
    </div>
  );
}

const reviewLabels: Record<ReviewStatus, string> = {
  pending: "در انتظار بررسی",
  published: "منتشر شده",
  rejected: "تأیید نشده",
};

function readNumber(value: string) {
  const digits = normalizeDigits(value).replace(/[٬,]/g, "").replace("٫", ".");
  return /^-?\d+(?:\.\d+)?$/.test(digits) ? Number(digits) : Number.NaN;
}

function isHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function ListingsPanel() {
  const [submissions, setSubmissions] = useState<ManagedListing[] | null>(null);
  const [loadingError, setLoadingError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void apiRequest<ManagedListing[]>("/submissions/mine", { signal: controller.signal }).then((records) => {
      if (controller.signal.aborted) return;
      setSubmissions((current) => {
        if (!current) return records;
        const seen = new Set(current.map(({ id }) => id));
        return [...current, ...records.filter(({ id }) => !seen.has(id))];
      });
    })
      .catch(() => { if (!controller.signal.aborted) setLoadingError(true); });
    return () => controller.abort();
  }, []);

  async function submitListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const title = fieldValue(fields, "title");
    const type = fieldValue(fields, "type");
    const city = provinces.flatMap((province) => province.cities)
      .find(({ id }) => id === fieldValue(fields, "cityId"));
    const address = fieldValue(fields, "address");
    const size = fieldValue(fields, "size");
    const lighting = fieldValue(fields, "lighting");
    const lat = readNumber(fieldValue(fields, "lat"));
    const lng = readNumber(fieldValue(fields, "lng"));
    const month = readNumber(fieldValue(fields, "month"));
    const year = readNumber(fieldValue(fields, "year"));
    const image = fieldValue(fields, "image");

    if (!title || !city || !address || !size || !lighting || (type !== "billboard" && type !== "straboard")) {
      setFeedback({ message: "نام سازه، نوع، شهر، نشانی و مشخصات سازه را تکمیل کنید.", error: true });
      return;
    }
    if (!Number.isFinite(lat) || lat < 24 || lat > 40 || !Number.isFinite(lng) || lng < 43 || lng > 64) {
      setFeedback({ message: "عرض و طول جغرافیایی محل سازه در ایران را به‌صورت عدد اعشاری وارد کنید.", error: true });
      return;
    }
    if (![month, year].every((price) => Number.isSafeInteger(price) && price > 0 && price <= 1_000_000_000_000)) {
      setFeedback({ message: "مبلغ اجاره ماهانه و سالانه را به تومان وارد کنید.", error: true });
      return;
    }
    if (image && !isHttpsUrl(image)) {
      setFeedback({ message: "نشانی تصویر باید با https:// شروع شود.", error: true });
      return;
    }

    const draft: ListingDraft = {
      type, title, city: city.name, cityId: city.id, address, lat, lng, size, lighting,
      status: "available", prices: { month, year },
      images: [image || (type === "billboard" ? media.billboard : media.straboard)],
    };
    setSubmitting(true);
    setFeedback(null);
    try {
      const submission = await apiRequest<ManagedListing>("/submissions", { method: "POST", data: draft });
      setSubmissions((previous) => [submission, ...(previous ?? []).filter(({ id }) => id !== submission.id)]);
      setLoadingError(false);
      form.reset();
      setFeedback({ message: "درخواست ثبت شد و برای بررسی به مدیر ارسال شد." });
    } catch (error) {
      setFeedback({ message: error instanceof ApiError && error.status === 401
        ? "برای ثبت سازه دوباره وارد حساب کاربری شوید."
        : "ثبت درخواست انجام نشد. اطلاعات را بررسی کنید و دوباره تلاش کنید.", error: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="account-operations account-operations--split">
      <section className="account-operations__card" aria-labelledby="create-listing-heading">
        <h2 id="create-listing-heading">اطلاعات سازه</h2>
        <form className="account-operations__form" onSubmit={submitListing}>
          <div className="account-operations__field">
            <label htmlFor="listing-name">نام سازه</label>
            <input id="listing-name" name="title" required maxLength={100} />
          </div>
          <div className="account-operations__field-row">
            <div className="account-operations__field">
              <label htmlFor="listing-format">نوع سازه</label>
              <select id="listing-format" name="type" required defaultValue="billboard">
                <option value="billboard">{formatLabels.billboard}</option>
                <option value="straboard">{formatLabels.straboard}</option>
              </select>
            </div>
            <div className="account-operations__field">
              <label htmlFor="listing-city">شهر</label>
              <select id="listing-city" name="cityId" required defaultValue="">
                <option value="" disabled>انتخاب شهر</option>
                {provinces.map((province) => (
                  <optgroup key={province.id} label={province.name}>
                    {province.cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
          <div className="account-operations__field">
            <label htmlFor="listing-address">نشانی دقیق</label>
            <textarea id="listing-address" name="address" rows={2} required maxLength={250} />
          </div>
          <div className="account-operations__field-row">
            <div className="account-operations__field">
              <label htmlFor="listing-lat">عرض جغرافیایی</label>
              <input id="listing-lat" name="lat" dir="ltr" inputMode="decimal" placeholder="35.758" required />
            </div>
            <div className="account-operations__field">
              <label htmlFor="listing-lng">طول جغرافیایی</label>
              <input id="listing-lng" name="lng" dir="ltr" inputMode="decimal" placeholder="51.358" required />
            </div>
          </div>
          <div className="account-operations__field-row">
            <div className="account-operations__field">
              <label htmlFor="listing-size">ابعاد سازه</label>
              <input id="listing-size" name="size" placeholder="۱۲ × ۴ متر" required maxLength={60} />
            </div>
            <div className="account-operations__field">
              <label htmlFor="listing-lighting">نورپردازی</label>
              <select id="listing-lighting" name="lighting" required>
                <option>نورپردازی شب</option>
                <option>بدون نورپردازی</option>
              </select>
            </div>
          </div>
          <div className="account-operations__field-row">
            <div className="account-operations__field">
              <label htmlFor="listing-month">اجاره ماهانه (تومان)</label>
              <input id="listing-month" name="month" dir="ltr" inputMode="numeric" required />
            </div>
            <div className="account-operations__field">
              <label htmlFor="listing-year">اجاره سالانه (تومان)</label>
              <input id="listing-year" name="year" dir="ltr" inputMode="numeric" required />
            </div>
          </div>
          <div className="account-operations__field">
            <label htmlFor="listing-image">لینک تصویر (اختیاری)</label>
            <input id="listing-image" name="image" type="url" dir="ltr" placeholder="https://" maxLength={1000} />
          </div>
          <button type="submit" className="button button-green account-operations__submit" disabled={submitting}>
            <Icon name="pin" size={18} />
            {submitting ? "در حال ارسال…" : "ثبت درخواست سازه"}
          </button>
          <FormFeedback feedback={feedback} />
        </form>
      </section>
      <section className="account-operations__card" aria-labelledby="submissions-heading">
        <h2 id="submissions-heading">سازه‌های ثبت‌شده</h2>
        {loadingError && !submissions ? (
          <p role="alert" className="account-operations__empty">دریافت درخواست‌های ثبت سازه انجام نشد.</p>
        ) : !submissions ? (
          <p role="status" className="account-operations__empty">در حال بارگذاری درخواست‌ها…</p>
        ) : submissions.length ? (
          <ul className="account-operations__records">
            {submissions.map((submission) => (
              <li key={submission.id} className="account-operations__submission">
                <div className="account-operations__record-main">
                  <strong>{submission.title}</strong>
                  <span>{formatLabels[submission.type]} · {submission.city}</span>
                  <p>{submission.address}</p>
                  <time dateTime={submission.createdAt}>{recordDate.format(new Date(submission.createdAt))}</time>
                </div>
                <span className="account-operations__status" data-review={submission.reviewStatus}>
                  {reviewLabels[submission.reviewStatus]}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="account-operations__empty">درخواستی برای ثبت سازه ندارید.</p>
        )}
      </section>
    </div>
  );
}
