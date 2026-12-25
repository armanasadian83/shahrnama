"use client";

import { useState, type FormEvent } from "react";
import { normalizeDigits } from "../booking-auth";
import { Icon } from "../icons";
import "./account-profile.css";

export type VerifiedProfile = {
  username: string;
  fullName: string;
  birthDate: string;
  nationalIdLast4: string;
  ibanLast4: string;
  accountLast4: string;
  cardLast4: string;
};

type ProfileProps = {
  phone: string;
  profile: VerifiedProfile | null;
  onVerify: (profile: VerifiedProfile) => void;
};

type FieldName = "fullName" | "username" | "nationalId" | "birthDate" | "account" | "iban" | "card";
type Errors = Partial<Record<FieldName, string>>;

function normalizeBirthDate(value: string) {
  const match = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(value);
  if (!match) return null;

  const [, year, month, day] = match;
  const monthNumber = Number(month);
  const dayNumber = Number(day);
  if (Number(year) === 0 || monthNumber < 1 || monthNumber > 12 || dayNumber < 1 || dayNumber > (monthNumber <= 6 ? 31 : 30)) {
    return null;
  }

  return [year, month.padStart(2, "0"), day.padStart(2, "0")].join("/");
}

function masked(last4: string, prefix = "") {
  return prefix + "•••• " + last4;
}

function Field({
  name,
  label,
  error,
  required = true,
  defaultValue,
  placeholder,
  inputMode,
  direction,
  autoComplete = "off",
}: {
  name: FieldName;
  label: string;
  error?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  inputMode?: "numeric" | "text";
  direction?: "ltr";
  autoComplete?: string;
}) {
  const id = "profile-" + name;

  return (
    <div className="account-profile__field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type="text"
        dir={direction}
        inputMode={inputMode}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id + "-error" : undefined}
      />
      {error && <p className="account-profile__error" id={id + "-error"}>{error}</p>}
    </div>
  );
}

export default function AccountProfile({ phone, profile, onVerify }: ProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const editing = isEditing || profile === null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const value = (name: FieldName) => String(values.get(name) ?? "").trim();
    const digits = (name: FieldName) => normalizeDigits(value(name)).replace(/[\s-]/g, "");

    const fullName = value("fullName");
    const username = value("username");
    const birthDate = normalizeBirthDate(normalizeDigits(value("birthDate")));
    const nationalId = digits("nationalId");
    const account = digits("account");
    const iban = digits("iban").toUpperCase();
    const card = digits("card");
    const validation: Errors = {};

    if (!fullName) validation.fullName = "نام و نام خانوادگی را وارد کنید.";
    if (!/^[\p{L}\p{N}_.-]{3,30}$/u.test(username)) {
      validation.username = "نام کاربری باید ۳ تا ۳۰ حرف، عدد، نقطه، خط تیره یا زیرخط داشته باشد.";
    }
    if ((!profile || nationalId) && !/^\d{10}$/.test(nationalId)) {
      validation.nationalId = "کد ملی ۱۰ رقمی را وارد کنید.";
    }
    if (!birthDate) validation.birthDate = "تاریخ شمسی را مانند ۱۳۷۵/۰۲/۱۰ وارد کنید.";
    if ((!profile || account) && !/^\d{4,30}$/.test(account)) {
      validation.account = "شماره حساب را با ارقام وارد کنید.";
    }
    if ((!profile || iban) && !/^IR\d{24}$/.test(iban)) {
      validation.iban = "شماره شبا را با IR و ۲۴ رقم وارد کنید.";
    }
    if ((!profile || card) && !/^\d{16}$/.test(card)) {
      validation.card = "شماره کارت ۱۶ رقمی را وارد کنید.";
    }

    setErrors(validation);
    const [firstError] = Object.keys(validation);
    if (firstError || !birthDate) {
      const field = form.elements.namedItem(firstError);
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }

    onVerify({
      username,
      fullName,
      birthDate,
      nationalIdLast4: nationalId.slice(-4) || profile?.nationalIdLast4 || "",
      ibanLast4: iban.slice(-4) || profile?.ibanLast4 || "",
      accountLast4: account.slice(-4) || profile?.accountLast4 || "",
      cardLast4: card.slice(-4) || profile?.cardLast4 || "",
    });
    setIsEditing(false);
  }

  function cancelEdit() {
    setErrors({});
    setIsEditing(false);
  }

  return (
    <div className="account-profile">
      <section className="account-profile__card account-profile__status" aria-labelledby="account-level">
        <span className="account-profile__level-icon" aria-hidden="true">
          <Icon name={profile ? "check" : "user"} size={21} />
        </span>
        <div>
          <h2 id="account-level">سطح کاربری</h2>
          <p>شماره موبایل <bdi dir="ltr">{phone}</bdi></p>
        </div>
        <div className="account-profile__level-badge" data-verified={Boolean(profile)} role="status">
          {profile ? "سطح ۲ · احراز هویت نمایشی تکمیل شد" : "سطح ۱"}
        </div>
      </section>

      {editing ? (
        <section className="account-profile__card account-profile__details" aria-labelledby="profile-verify">
          <header className="account-profile__section-heading">
            <h2 id="profile-verify">{profile ? "ویرایش اطلاعات حساب" : "تکمیل احراز هویت نمایشی"}</h2>
            <p>{profile ? "برای تغییر شماره‌ها، مقدار کامل جدید را وارد کنید." : "برای فعال شدن سطح ۲ در نسخهٔ نمایشی، از اطلاعات نمونه استفاده کنید."}</p>
          </header>

          <form onSubmit={submit} noValidate aria-describedby="profile-storage-note">
            {Object.keys(errors).length > 0 && (
              <p className="sr-only" role="alert">لطفاً اطلاعات مشخص‌شده را اصلاح کنید.</p>
            )}
            <fieldset className="account-profile__group">
              <legend>اطلاعات هویتی</legend>
              <div className="account-profile__grid">
                <Field name="fullName" label="نام و نام خانوادگی" defaultValue={profile?.fullName} error={errors.fullName} autoComplete="name" />
                <Field name="username" label="نام کاربری" defaultValue={profile?.username} error={errors.username} autoComplete="username" />
                <Field name="nationalId" label="کد ملی" direction="ltr" inputMode="numeric" required={!profile} placeholder={profile ? masked(profile.nationalIdLast4) : "۱۰ رقم"} error={errors.nationalId} />
                <Field name="birthDate" label="تاریخ تولد شمسی" direction="ltr" defaultValue={profile?.birthDate} placeholder="۱۳۷۵/۰۲/۱۰" error={errors.birthDate} />
              </div>
            </fieldset>

            <fieldset className="account-profile__group">
              <legend>اطلاعات بانکی</legend>
              <div className="account-profile__grid">
                <Field name="account" label="شماره حساب" direction="ltr" inputMode="numeric" required={!profile} placeholder={profile ? masked(profile.accountLast4) : undefined} error={errors.account} />
                <Field name="iban" label="شماره شبا" direction="ltr" required={!profile} placeholder={profile ? masked(profile.ibanLast4, "IR ") : "IR ..."} error={errors.iban} />
                <Field name="card" label="شماره کارت" direction="ltr" inputMode="numeric" required={!profile} placeholder={profile ? masked(profile.cardLast4) : "۱۶ رقم"} error={errors.card} />
              </div>
            </fieldset>

            <p className="account-profile__note" id="profile-storage-note">
              از شماره‌های هویتی و بانکی، فقط چهار رقم پایانی در مرورگر ذخیره می‌شود.
            </p>
            <div className="account-profile__actions">
              <button type="submit" className="button button-green">
                <Icon name="check" size={18} />
                {profile ? "ذخیره تغییرات" : "تأیید اطلاعات نمونه و فعال‌سازی سطح ۲"}
              </button>
              {profile && <button type="button" className="button account-profile__secondary" onClick={cancelEdit}>انصراف</button>}
            </div>
          </form>
        </section>
      ) : (
        <section className="account-profile__card account-profile__details" aria-labelledby="profile-summary">
          <header className="account-profile__section-heading account-profile__summary-heading">
            <h2 id="profile-summary">اطلاعات حساب</h2>
            <button type="button" className="button account-profile__secondary" onClick={() => setIsEditing(true)}>ویرایش اطلاعات</button>
          </header>
          {profile && (
            <dl className="account-profile__summary">
              <div><dt>نام و نام خانوادگی</dt><dd>{profile.fullName}</dd></div>
              <div><dt>نام کاربری</dt><dd><bdi>{profile.username}</bdi></dd></div>
              <div><dt>تاریخ تولد شمسی</dt><dd><bdi dir="ltr">{profile.birthDate}</bdi></dd></div>
              <div><dt>کد ملی</dt><dd><bdi dir="ltr">{masked(profile.nationalIdLast4)}</bdi></dd></div>
              <div><dt>شماره حساب</dt><dd><bdi dir="ltr">{masked(profile.accountLast4)}</bdi></dd></div>
              <div><dt>شماره شبا</dt><dd><bdi dir="ltr">{masked(profile.ibanLast4, "IR ")}</bdi></dd></div>
              <div><dt>شماره کارت</dt><dd><bdi dir="ltr">{masked(profile.cardLast4)}</bdi></dd></div>
            </dl>
          )}
        </section>
      )}
    </div>
  );
}
