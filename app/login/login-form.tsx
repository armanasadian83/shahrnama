"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { DEMO_CODE, normalizeDigits, normalizeMobile } from "../booking-auth";
import { useBookingCart } from "../booking-cart";
import { Icon } from "../icons";
import { listings, periodLabels, persianNumber, type Period } from "../listings";

export function LoginLoading() {
  return (
    <div className="login-page__content">
      <h1 id="login-title">ورود به حساب کاربری</h1>
      <p className="login-page__description" role="status">در حال بارگذاری…</p>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const { ready, signIn } = useBookingCart();
  const listingId = search.get("listing");
  const periodParam = search.get("period");
  const period: Period | null = periodParam === "month" || periodParam === "year"
    ? periodParam
    : null;
  const listing = listings.find((item) => item.id === listingId && item.status === "available");
  const pending = listing && period ? { id: listing.id, period } : undefined;
  const next = search.get("next");
  const destination = pending || next === "cart" ? "/cart" : next === "account" ? "/account" : "/";
  const invalidSelection = !pending && (search.has("listing") || search.has("period"));

  const [phoneDraft, setPhoneDraft] = useState("");
  const [challengePhone, setChallengePhone] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [continuing, setContinuing] = useState(false);
  const phoneField = useRef<HTMLInputElement>(null);
  const codeField = useRef<HTMLInputElement>(null);
  const returnToPhone = useRef(false);

  useEffect(() => {
    if (challengePhone) {
      codeField.current?.focus();
    } else if (returnToPhone.current) {
      phoneField.current?.focus();
      returnToPhone.current = false;
    }
  }, [challengePhone]);

  function submitPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeMobile(phoneDraft);

    if (!normalized) {
      setError("شماره موبایل را با ۰۹ و به‌صورت ۱۱ رقمی وارد کنید.");
      phoneField.current?.focus();
      return;
    }

    setPhoneDraft(normalized);
    setError("");
    setChallengePhone(normalized);
  }

  function editPhone() {
    returnToPhone.current = true;
    setError("");
    setCode("");
    setChallengePhone(null);
  }

  function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challengePhone || !ready || continuing) return;

    const normalized = normalizeDigits(code).trim();
    if (!/^\d{6}$/.test(normalized)) {
      setError("کد تأیید ۶ رقمی را وارد کنید.");
      codeField.current?.focus();
      return;
    }

    if (!signIn(challengePhone, normalized, pending)) {
      setError("کد تأیید درست نیست. کد آزمایشی را دوباره وارد کنید.");
      codeField.current?.focus();
      codeField.current?.select();
      return;
    }

    setError("");
    setContinuing(true);
    router.replace(destination);
  }

  if (!ready) return <LoginLoading />;

  return (
    <div className="login-page__content">
      <div className="login-page__intro">
        <h1 id="login-title">{challengePhone ? "تأیید شماره موبایل" : "ورود به حساب کاربری"}</h1>
        {challengePhone ? (
          <div className="login-page__phone-summary">
            <span className="login-page__description">
              کد تأیید شماره <bdi>{challengePhone}</bdi> را وارد کنید.
            </span>
            <button type="button" className="login-page__text-button" onClick={editPhone}>
              تغییر شماره
            </button>
          </div>
        ) : (
          <p className="login-page__description">
            {pending ? "برای افزودن این سازه به سبد خرید، وارد حساب خود شوید." : "برای ادامه، شماره موبایل خود را وارد کنید."}
          </p>
        )}
      </div>

      {listing && period && (
        <div className="login-page__selection">
          <div className="login-page__selection-icon"><Icon name="cart" size={19} /></div>
          <div>
            <strong>{listing.title}</strong>
            <p>{listing.city} · اجاره {periodLabels[period]} · {persianNumber.format(listing.prices[period])} تومان</p>
          </div>
        </div>
      )}

      {invalidSelection && (
        <p className="login-page__selection-note">
          برای رزرو، سازه‌ای در دسترس را از نقشه انتخاب کنید.
        </p>
      )}

      {challengePhone ? (
        <form className="login-page__form" onSubmit={submitCode} noValidate>
          <div className="login-page__field">
            <label htmlFor="login-code">کد تأیید</label>
            <input
              ref={codeField}
              id="login-code"
              name="code"
              className="login-page__code"
              dir="ltr"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="۰۰۰۰۰۰"
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-code-hint login-error" : "login-code-hint"}
              required
            />
            {error && <p id="login-error" className="login-page__error" role="alert">{error}</p>}
          </div>
          <p id="login-code-hint" className="login-page__hint">
            کد ورود آزمایشی <bdi>{DEMO_CODE}</bdi>
          </p>
          <button type="submit" className="button button-green login-page__submit" disabled={continuing}>
            {continuing ? "در حال ورود…" : "تأیید و ورود"}
            <Icon name="left" size={17} />
          </button>
        </form>
      ) : (
        <form className="login-page__form" onSubmit={submitPhone} noValidate>
          <div className="login-page__field">
            <label htmlFor="login-phone">شماره موبایل</label>
            <input
              ref={phoneField}
              id="login-phone"
              name="phone"
              dir="ltr"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              value={phoneDraft}
              onChange={(event) => {
                setPhoneDraft(event.target.value);
                setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
              required
            />
            {error && <p id="login-error" className="login-page__error" role="alert">{error}</p>}
          </div>
          <button type="submit" className="button button-green login-page__submit">
            دریافت کد تأیید
            <Icon name="left" size={17} />
          </button>
        </form>
      )}
    </div>
  );
}
