"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Icon } from "../icons";
import { formatLabels, media } from "../listings";
import type { Submission, Ticket } from "./dashboard-types";
import "./account-operations.css";

type TicketDraft = Omit<Ticket, "id" | "createdAt">;
type SubmissionDraft = Omit<Submission, "id" | "createdAt">;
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

export function ListingsPanel({
  submissions,
  onCreate,
}: {
  submissions: Submission[];
  onCreate: (draft: SubmissionDraft) => void;
}) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  function submitListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const title = fieldValue(fields, "title");
    const type = fieldValue(fields, "type");
    const city = fieldValue(fields, "city");
    const address = fieldValue(fields, "address");

    if (!title || !city || !address || (type !== "billboard" && type !== "straboard")) {
      setFeedback({ message: "نام سازه، نوع، شهر و نشانی را تکمیل کنید.", error: true });
      return;
    }

    onCreate({ title, type, city, address });
    form.reset();
    setFeedback({ message: "درخواست ثبت سازه برای بررسی در پنل ذخیره شد." });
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
              <input id="listing-city" name="city" required maxLength={60} />
            </div>
          </div>
          <div className="account-operations__field">
            <label htmlFor="listing-address">نشانی دقیق</label>
            <textarea id="listing-address" name="address" rows={3} required maxLength={300} />
          </div>
          <button type="submit" className="button button-green account-operations__submit">
            <Icon name="pin" size={18} />
            ثبت درخواست سازه
          </button>
          <FormFeedback feedback={feedback} />
        </form>
      </section>
      <section className="account-operations__card" aria-labelledby="submissions-heading">
        <h2 id="submissions-heading">سازه‌های ثبت‌شده</h2>
        {submissions.length ? (
          <ul className="account-operations__records">
            {submissions.map((submission) => (
              <li key={submission.id} className="account-operations__submission">
                <div className="account-operations__record-main">
                  <strong>{submission.title}</strong>
                  <span>{formatLabels[submission.type]} · {submission.city}</span>
                  <p>{submission.address}</p>
                  <time dateTime={submission.createdAt}>{recordDate.format(new Date(submission.createdAt))}</time>
                </div>
                <span className="account-operations__status">در انتظار بررسی</span>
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
