"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { type BookingEntry, useBookingCart } from "../booking-cart";
import { BrandMark, Icon } from "../icons";
import { periodLabels, persianNumber } from "../listings";
import "./cart.css";

function Price({ value }: { value: number }) {
  return <span className="cart-page__price">{persianNumber.format(value)} <small>تومان</small></span>;
}

function CartItems({ entries, onRemove }: { entries: BookingEntry[]; onRemove: (id: string) => void }) {
  return (
    <section className="cart-page__card cart-page__items" aria-labelledby="cart-items-heading">
      <div className="cart-page__section-heading">
        <h2 id="cart-items-heading">سازه‌های انتخاب‌شده</h2>
        <span>{persianNumber.format(entries.length)} سازه</span>
      </div>
      <ul className="cart-page__list">
        {entries.map((entry) => (
          <li key={entry.id} className="cart-page__item">
            <Image src={entry.image} alt="" width={100} height={72} unoptimized />
            <div className="cart-page__item-info">
              <strong>{entry.title}</strong>
              <span><Icon name="pin" size={15} />{entry.city}</span>
            </div>
            <div className="cart-page__item-cost">
              <span>اجاره {periodLabels[entry.period]}</span>
              <Price value={entry.price} />
            </div>
            <button type="button" className="cart-page__text-button cart-page__remove" aria-label={"حذف " + entry.title + " از سبد"} onClick={() => onRemove(entry.id)}>
              حذف
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Cart() {
  const { entries, phone, ready, remove, reserve, signOut } = useBookingCart();
  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [nameError, setNameError] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const total = entries.reduce((sum, entry) => sum + entry.price, 0);
  const view = step === "success" && !entries.length ? "success" : step === "checkout" && entries.length ? "checkout" : "cart";

  useEffect(() => {
    if (view === "checkout" || view === "success") headingRef.current?.focus();
  }, [view]);

  function submitReservation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (!name) {
      setNameError(true);
      nameInput.current?.focus();
      return;
    }
    if (reserve()) setStep("success");
  }

  return (
    <div className="cart-page">
      <header className="cart-page__header">
        <div className="shell cart-page__nav">
          <Link className="brand" href="/" aria-label="شهرنما، خانه">
            <BrandMark />
            <span>شهرنما</span>
          </Link>
          <div className="cart-page__nav-actions">
            {phone && (
              <button
                type="button"
                className="cart-page__text-button"
                onClick={() => {
                  setSignOutError(false);
                  void signOut().then(() => {
                    setStep("cart");
                    setNameError(false);
                  }).catch(() => setSignOutError(true));
                }}
              >
                خروج
              </button>
            )}
            <Link href="/map" className="button cart-page__map-link">
              <Icon name="pin" size={17} />نقشه سازه‌ها
            </Link>
          </div>
        </div>
      </header>

      <main className="shell cart-page__main" aria-labelledby="cart-heading">
        <div className="cart-page__title">
          <span className="cart-page__title-icon"><Icon name="cart" size={24} /></span>
          <h1 id="cart-heading">سبد خرید</h1>
        </div>

        {signOutError && <p role="alert">خروج از حساب انجام نشد. دوباره تلاش کنید.</p>}
        {!ready ? (
          <p className="cart-page__card cart-page__loading" role="status">در حال بارگذاری سبد خرید…</p>
        ) : !phone ? (
          <section className="cart-page__card cart-page__state">
            <span className="cart-page__state-icon"><Icon name="user" size={27} /></span>
            <h2>ورود به حساب کاربری</h2>
            <p>برای مشاهده سبد خرید و ثبت رزرو، با شماره موبایل خود وارد شوید.</p>
            <Link href="/login?next=cart" className="button button-green">ورود به حساب</Link>
          </section>
        ) : view === "success" ? (
          <section className="cart-page__card cart-page__state">
            <span className="cart-page__state-icon"><Icon name="check" size={28} /></span>
            <h2 ref={headingRef} tabIndex={-1}>درخواست رزرو ثبت شد</h2>
            <p>درخواست شما در نسخه نمایشی ثبت شد.</p>
            <Link href="/account?tab=orders" className="button button-green">مشاهده سفارشات</Link>
          </section>
        ) : !entries.length ? (
          <section className="cart-page__card cart-page__state">
            <span className="cart-page__state-icon"><Icon name="cart" size={28} /></span>
            <h2>سبد خرید شما خالی است</h2>
            <p>یک سازه قابل اجاره را روی نقشه انتخاب کنید.</p>
            <Link href="/map" className="button button-green">جستجو روی نقشه <Icon name="left" size={16} /></Link>
          </section>
        ) : (
          <div className="cart-page__layout">
            <CartItems entries={entries} onRemove={remove} />
            <section className="cart-page__card cart-page__summary" aria-labelledby="cart-summary-heading">
              <h2 id="cart-summary-heading" ref={headingRef} tabIndex={-1}>{view === "checkout" ? "تکمیل رزرو" : "خلاصه رزرو"}</h2>
              <div className="cart-page__total">
                <span>مبلغ کل</span>
                <strong><Price value={total} /></strong>
              </div>

              {view === "checkout" ? (
                <form className="cart-page__form" onSubmit={submitReservation} noValidate>
                  <label htmlFor="cart-full-name">نام و نام خانوادگی</label>
                  <input id="cart-full-name" name="name" ref={nameInput} autoComplete="name" required aria-invalid={nameError} aria-describedby={nameError ? "cart-name-error" : undefined} onChange={() => setNameError(false)} />
                  {nameError && <p id="cart-name-error" className="cart-page__error" role="alert">نام و نام خانوادگی را وارد کنید.</p>}
                  <div className="cart-page__verified-phone">
                    <span><Icon name="check" size={15} />شماره موبایل تأییدشده</span>
                    <bdi dir="ltr">{phone}</bdi>
                  </div>
                  <p className="cart-page__note">این رزرو آزمایشی است و پرداختی انجام نمی‌شود.</p>
                  <button className="button button-lime" type="submit">ثبت درخواست رزرو</button>
                  <button className="cart-page__text-button" type="button" onClick={() => { setNameError(false); setStep("cart"); }}>بازگشت به سبد</button>
                </form>
              ) : (
                <button className="button button-lime cart-page__checkout" type="button" onClick={() => setStep("checkout")}>
                  ادامه و ثبت درخواست <Icon name="left" size={16} />
                </button>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
