"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError, apiRequest, type SessionUser, type ManagedListing } from "../api-client";
import { BrandMark, Icon } from "../icons";
import { persianNumber } from "../listings";
import {
  adminErrorMessage, persianDate,
} from "./admin-api";
import AdminInventory from "./admin-inventory";

const sections = [
  { id: "listings", label: "سازه‌ها", icon: "billboard" },
  { id: "map", label: "نقشهٔ سازه‌ها", icon: "pin" },
  { id: "customers", label: "کاربران", icon: "user" },
  { id: "admins", label: "مدیران", icon: "orders" },
] as const;

type Section = (typeof sections)[number]["id"];
type DashboardData = { listings: ManagedListing[]; customers: SessionUser[]; admins: SessionUser[] };

export default function AdminDashboard() {
  const [user, setUser] = useState<SessionUser | null | undefined>();
  const [sessionError, setSessionError] = useState("");
  const [data, setData] = useState<DashboardData>();
  const [loadError, setLoadError] = useState("");
  const [loadVersion, setLoadVersion] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [section, setSection] = useState<Section>("listings");

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<{ user: SessionUser | null }>("/auth/session", { signal: controller.signal }).then(({ user }) => {
      if (!controller.signal.aborted) setUser(user?.role === "admin" ? user : null);
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      setSessionError(adminErrorMessage(error));
      setUser(null);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([
      apiRequest<ManagedListing[]>("/admin/listings", options),
      apiRequest<SessionUser[]>("/admin/users", options),
      apiRequest<SessionUser[]>("/admin/admins", options),
    ]).then(([listings, customers, admins]) => {
      if (controller.signal.aborted) return;
      setData({ listings, customers, admins });
      setLoadError("");
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        setUser(null);
        setData(undefined);
        setLoadError("");
        setSessionError(error.status === 403 ? "این حساب به پنل مدیریت دسترسی ندارد." : "نشست مدیریت پایان یافته است. دوباره وارد شوید.");
      } else {
        setLoadError(adminErrorMessage(error));
      }
    }).finally(() => {
      if (!controller.signal.aborted) setRefreshing(false);
    });
    return () => controller.abort();
  }, [user, loadVersion]);

  function refreshData() {
    setRefreshing(true);
    setLoadError("");
    setLoadVersion((version) => version + 1);
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      setUser(null);
      setData(undefined);
      setSection("listings");
      setRefreshing(false);
      setSessionError("");
      setLoadError("");
    } catch (error) {
      setLoadError(adminErrorMessage(error));
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="shell admin-header__inner">
          <Link className="brand" href="/" aria-label="شهرنما، صفحهٔ اصلی">
            <BrandMark /><span>شهرنما</span>
          </Link>
          <div className="admin-header__actions">
            {user && (
              <button className="admin-button" type="button" onClick={signOut} disabled={signingOut}>
                <Icon name="signout" size={17} /> خروج
              </button>
            )}
            <Link className="admin-link" href="/map"><Icon name="pin" size={16} /> نقشهٔ عمومی</Link>
          </div>
        </div>
      </header>

      {user === undefined ? (
        <main className="shell admin-loading" role="status">در حال بررسی نشست مدیریت…</main>
      ) : !user ? (
        <AdminLogin initialError={sessionError} onSuccess={(account) => {
          setSessionError("");
          setUser(account);
        }} />
      ) : (
        <main className="shell admin-main" aria-busy={refreshing}>
          <div className="admin-title">
            <div>
              <h1>پنل مدیریت</h1>
              <p>مدیریت سازه‌های تبلیغاتی و حساب‌های شهرنما</p>
            </div>
            <div className="admin-title__actions">
              <div className="admin-identity">
                <Icon name="user" size={18} />
                <bdi>{user.name || user.email || "مدیر"}</bdi>
              </div>
              <button className="admin-button" type="button" onClick={refreshData} disabled={refreshing || (!data && !loadError)}>
                {refreshing ? "در حال به‌روزرسانی…" : "به‌روزرسانی اطلاعات"}
              </button>
            </div>
          </div>
          {loadError && <p className="admin-alert" role="alert">{loadError}</p>}
          {data ? (
            <>
              <dl className="admin-metrics">
                <Metric title="سازه‌ها" amount={data.listings.length} icon="billboard" />
                <Metric title="در انتظار بررسی" amount={data.listings.filter((item) => item.reviewStatus === "pending").length} icon="orders" />
                <Metric title="کاربران" amount={data.customers.length} icon="user" />
                <Metric title="مدیران" amount={data.admins.length} icon="check" />
              </dl>
              <nav className="admin-nav" aria-label="بخش‌های مدیریت">
                {sections.map(({ id, label, icon }) => (
                  <button type="button" key={id} onClick={() => setSection(id)} aria-current={section === id ? "page" : undefined}>
                    <Icon name={icon} size={18} />{label}
                  </button>
                ))}
              </nav>
              {section === "listings" || section === "map" ? (
                <AdminInventory mode={section} listings={data.listings} onSaved={(listing) => {
                  setData((current) => current && {
                    ...current,
                    listings: current.listings.some(({ id }) => id === listing.id)
                      ? current.listings.map((item) => item.id === listing.id ? listing : item)
                      : [listing, ...current.listings],
                  });
                }} />
              ) : (
                <PeopleTable title={section === "customers" ? "کاربران" : "مدیران"} people={data[section]} />
              )}
            </>
          ) : !loadError && <p className="admin-loading" role="status">در حال دریافت اطلاعات…</p>}
        </main>
      )}
    </div>
  );
}

function AdminLogin({ initialError, onSuccess }: { initialError: string; onSuccess: (user: SessionUser) => void }) {
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);
    try {
      const { user } = await apiRequest<{ user: SessionUser }>("/auth/admin/login", {
        method: "POST",
        data: { email: String(form.get("email")).trim(), password: String(form.get("password")) },
      });
      if (user.role !== "admin") throw new ApiError(403);
      onSuccess(user);
    } catch (error) {
      setError(adminErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="shell admin-login">
      <section className="admin-panel admin-login__panel" aria-labelledby="admin-login-title">
        <div className="admin-login__icon"><Icon name="user" size={25} /></div>
        <h1 id="admin-login-title">ورود مدیران</h1>
        <form className="admin-form" onSubmit={(event) => void login(event)}>
          <label>ایمیل<input type="email" name="email" dir="ltr" autoComplete="username" required maxLength={254} /></label>
          <label>گذرواژه<input type="password" name="password" dir="ltr" autoComplete="current-password" required maxLength={256} /></label>
          {error && <p className="admin-alert" role="alert">{error}</p>}
          <button className="button button-green" type="submit" disabled={submitting}>
            {submitting ? "در حال ورود…" : "ورود به پنل مدیریت"}
          </button>
        </form>
      </section>
    </main>
  );
}

function Metric({ title, amount, icon }: { title: string; amount: number; icon: (typeof sections)[number]["icon"] | "check" }) {
  return (
    <div className="admin-metric">
      <dt><Icon name={icon} size={18} />{title}</dt>
      <dd>{persianNumber.format(amount)}</dd>
    </div>
  );
}

function PeopleTable({ title, people }: { title: string; people: SessionUser[] }) {
  return (
    <section className="admin-panel" aria-label={title}>
      <div className="admin-panel__heading"><h2>{title}</h2><span>{persianNumber.format(people.length)} نفر</span></div>
      {people.length > 0 ? (
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead><tr><th scope="col">نام</th><th scope="col">شماره همراه</th><th scope="col">ایمیل</th><th scope="col">تاریخ ثبت</th></tr></thead>
            <tbody>{people.map((person) => (
              <tr key={person.id}>
                <td>{person.name || (person.role === "admin" ? "مدیر" : "کاربر")}</td>
                <td><bdi dir="ltr">{person.phone || "—"}</bdi></td>
                <td><bdi dir="ltr">{person.email || "—"}</bdi></td>
                <td>{persianDate.format(new Date(person.createdAt))}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <p className="admin-empty">هنوز حسابی در این بخش ثبت نشده است.</p>}
    </section>
  );
}
