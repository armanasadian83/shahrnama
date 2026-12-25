"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useBookingCart } from "../booking-cart";
import { BrandMark, Icon } from "../icons";
import { persianNumber } from "../listings";
import { FinancePanel, OrdersPanel } from "./account-billing";
import { CampaignPanel, ListingsPanel, SupportPanel } from "./account-operations";
import AccountProfile from "./account-profile";
import { dashboardSnapshot, readDashboard, subscribeToDashboard, updateDashboard } from "./dashboard-data";

const sections = [
  { id: "profile", label: "جزئیات حساب", icon: "user" },
  { id: "orders", label: "سفارشات", icon: "orders" },
  { id: "finance", label: "مدیریت مالی", icon: "wallet" },
  { id: "support", label: "تیکت و پشتیبانی", icon: "support" },
  { id: "campaigns", label: "کمپین و کد تخفیف", icon: "tag" },
  { id: "listings", label: "ثبت استرابورد / بیلبورد", icon: "billboard" },
] as const;

type Section = (typeof sections)[number];

function AccountHeader({ cartCount = 0 }: { cartCount?: number }) {
  return (
    <header className="account-page__header">
      <div className="shell account-page__header-inner">
        <Link className="brand" href="/" aria-label="شهرنما، صفحه اصلی"><BrandMark /><span>شهرنما</span></Link>
        <nav className="account-page__shortcuts" aria-label="دسترسی سریع">
          <Link className="account-page__map-link" href="/map"><Icon name="pin" size={18} /><span>نقشه سازه‌ها</span></Link>
          <Link className="icon-button cart-button" href="/cart" aria-label={cartCount ? "سبد خرید، " + persianNumber.format(cartCount) + " سازه" : "سبد خرید"}>
            <Icon name="cart" size={22} />
            {cartCount > 0 && <span className="cart-count" aria-hidden="true">{persianNumber.format(cartCount)}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function DashboardLoading() {
  return (
    <div className="account-page">
      <AccountHeader />
      <main className="shell account-page__access">
        <h1>حساب من</h1>
        <p role="status">در حال بارگذاری حساب کاربری…</p>
      </main>
    </div>
  );
}

export default function AccountDashboard() {
  const { entries, phone, ready, signOut } = useBookingCart();
  const router = useRouter();
  const search = useSearchParams();
  const activeSection = sections.find(({ id }) => id === search.get("tab")) ?? sections[0];

  if (!ready) return <DashboardLoading />;

  if (!phone) {
    return (
      <div className="account-page">
        <AccountHeader />
        <main className="shell account-page__access">
          <span className="account-page__avatar"><Icon name="user" size={25} /></span>
          <h1>حساب من</h1>
          <p>برای مشاهده پنل کاربری، با شماره موبایل خود وارد شوید.</p>
          <Link className="button button-green" href="/login?next=account">ورود به حساب کاربری</Link>
        </main>
      </div>
    );
  }

  return (
    <div className="account-page">
      <AccountHeader cartCount={entries.length} />
      <DashboardContent
        phone={phone}
        section={activeSection}
        onSignOut={() => { signOut(); router.replace("/"); }}
      />
    </div>
  );
}

function DashboardContent({ phone, section, onSignOut }: { phone: string; section: Section; onSignOut: () => void }) {
  const snapshot = useSyncExternalStore(subscribeToDashboard, () => dashboardSnapshot(phone), () => "");
  const data = readDashboard(snapshot);
  const name = data.profile?.fullName ?? "حساب من";
  const level = data.profile ? "سطح ۲" : "سطح ۱";

  return (
    <div className="shell account-page__layout">
      <aside className="account-page__sidebar" aria-label="پنل کاربری">
        <div className="account-page__identity">
          <span className="account-page__avatar"><Icon name="user" size={23} /></span>
          <div className="account-page__identity-copy">
            <strong>{name}</strong>
            <bdi dir="ltr">{phone}</bdi>
          </div>
          <span className="account-page__level">{level}</span>
        </div>
        <nav className="account-page__nav" aria-label="بخش‌های حساب کاربری">
          {sections.map((item) => (
            <Link
              key={item.id}
              href={item.id === "profile" ? "/account" : "/account?tab=" + item.id}
              aria-current={section.id === item.id ? "page" : undefined}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <button className="account-page__signout" type="button" onClick={onSignOut}><Icon name="signout" size={19} />خروج از حساب</button>
      </aside>

      <main className="account-page__main" aria-labelledby="account-section-title">
        <div className="account-page__title">
          <span><Icon name={section.icon} size={25} /></span>
          <h1 id="account-section-title">{section.label}</h1>
        </div>

        {section.id === "profile" && <AccountProfile
          phone={phone}
          profile={data.profile}
          onVerify={(profile) => updateDashboard(phone, (current) => ({ ...current, profile }))}
        />}
        {section.id === "orders" && <OrdersPanel orders={data.orders} />}
        {section.id === "finance" && <FinancePanel
          orders={data.orders}
          requestedInvoiceIds={data.requestedInvoiceIds}
          onRequestInvoice={(id) => updateDashboard(phone, (current) => ({
            ...current,
            requestedInvoiceIds: current.requestedInvoiceIds.includes(id)
              ? current.requestedInvoiceIds
              : [...current.requestedInvoiceIds, id],
          }))}
        />}
        {section.id === "support" && <SupportPanel
          tickets={data.tickets}
          onCreate={(ticket) => updateDashboard(phone, (current) => ({
            ...current,
            tickets: [{ ...ticket, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...current.tickets],
          }))}
        />}
        {section.id === "campaigns" && <CampaignPanel />}
        {section.id === "listings" && <ListingsPanel
          submissions={data.submissions}
          onCreate={(submission) => updateDashboard(phone, (current) => ({
            ...current,
            submissions: [{ ...submission, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...current.submissions],
          }))}
        />}
      </main>
    </div>
  );
}
