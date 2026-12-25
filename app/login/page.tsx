import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BrandMark, Icon } from "../icons";
import { media } from "../listings";
import { LoginForm, LoginLoading } from "./login-form";
import "./login.css";

export const metadata: Metadata = {
  title: "ورود به حساب کاربری | شهرنما",
  description: "ورود به شهرنما با شماره موبایل و کد تأیید آزمایشی.",
};

export default function LoginPage() {
  return (
    <main className="login-page">
      <header className="login-page__header">
        <Link href="/" className="brand" aria-label="شهرنما، صفحه اصلی">
          <BrandMark />
          <span>شهرنما</span>
        </Link>
        <Link href="/map" className="login-page__map-link">
          <Icon name="pin" size={18} />
          نقشه سازه‌ها
        </Link>
      </header>

      <div className="login-page__layout">
        <section className="login-page__panel" aria-labelledby="login-title">
          <Suspense fallback={<LoginLoading />}>
            <LoginForm />
          </Suspense>
        </section>
        <div className="login-page__media">
          <Image
            src={media.hero}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 700px) 100vw, 55vw"
            preload
          />
        </div>
      </div>
    </main>
  );
}
