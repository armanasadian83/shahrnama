"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { DEMO_CODE, normalizeDigits, normalizeMobile } from "./booking-auth";
import { recordDashboardOrder } from "./account/dashboard-data";
import { listings, type Listing, type Period } from "./listings";

export type BookingEntry = {
  id: string;
  title: string;
  city: string;
  image: string;
  period: Period;
  price: number;
};

type CartItem = Pick<BookingEntry, "id" | "period">;
type Session = { phone: string; items: CartItem[] };

type Cart = {
  entries: BookingEntry[];
  phone: string | null;
  ready: boolean;
  add: (listing: Listing, period: Period) => string | null;
  remove: (id: string) => void;
  reserve: () => boolean;
  has: (id: string, period: Period) => boolean;
  signIn: (phone: string, code: string, pending?: CartItem) => boolean;
  signOut: () => void;
};

const CartContext = createContext<Cart | null>(null);
const storageKey = "shahrnama-booking-session-v1";
const changeEvent = storageKey + "-change";
let fallbackSession: string | null = null;

function readStorage() {
  if (fallbackSession !== null) return fallbackSession;
  try {
    return window.sessionStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}

function persistSession(session: Session | null) {
  const value = session ? JSON.stringify(session) : "";
  try {
    window.sessionStorage.setItem(storageKey, value);
    fallbackSession = null;
  } catch {
    fallbackSession = value;
  }
  window.dispatchEvent(new Event(changeEvent));
}

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  return () => window.removeEventListener(changeEvent, onChange);
}

function decodeSession(raw: string | null): Session | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<Session> | null;
    const phone = typeof data?.phone === "string" ? normalizeMobile(data.phone) : null;
    if (!phone || !Array.isArray(data?.items)) return null;

    return {
      phone,
      items: data.items.filter((item) =>
        item && typeof item.id === "string" && (item.period === "month" || item.period === "year"),
      ),
    };
  } catch {
    return null;
  }
}

function findAvailableListing(id: string) {
  return listings.find((listing) => listing.id === id && listing.status === "available");
}

function updateItem(items: CartItem[], next: CartItem) {
  return [...items.filter(({ id }) => id !== next.id), next];
}

function getEntries(items: CartItem[]): BookingEntry[] {
  return items.flatMap(({ id, period }) => {
    const listing = findAvailableListing(id);
    return listing ? [{
      id,
      period,
      title: listing.title,
      city: listing.city,
      image: listing.images[0],
      price: listing.prices[period],
    }] : [];
  });
}

export function BookingCartProvider({ children }: { children: ReactNode }) {
  const rawSession = useSyncExternalStore(subscribe, readStorage, () => null);
  const session = decodeSession(rawSession);
  const entries = getEntries(session?.items ?? []);

  function add(listing: Listing, period: Period) {
    if (!findAvailableListing(listing.id)) return null;
    const current = decodeSession(readStorage());
    if (!current) {
      const query = new URLSearchParams({ listing: listing.id, period });
      return "/login?" + query.toString();
    }

    persistSession({ ...current, items: updateItem(current.items, { id: listing.id, period }) });
    return "/cart";
  }

  function signIn(phoneNumber: string, code: string, pending?: CartItem) {
    const phone = normalizeMobile(phoneNumber);
    if (!phone || normalizeDigits(code).trim() !== DEMO_CODE) return false;

    const current = decodeSession(readStorage());
    let items = current?.phone === phone ? current.items : [];
    if (pending && findAvailableListing(pending.id)) {
      items = updateItem(items, pending);
    }
    persistSession({ phone, items });
    return true;
  }

  function remove(id: string) {
    const current = decodeSession(readStorage());
    if (current) persistSession({ ...current, items: current.items.filter((item) => item.id !== id) });
  }

  function reserve() {
    const current = decodeSession(readStorage());
    if (!current) return false;

    const items = getEntries(current.items).map(({ id, title, city, period, price }) => ({ id, title, city, period, price }));
    if (!items.length) return false;

    recordDashboardOrder(current.phone, items);
    persistSession({ ...current, items: [] });
    return true;
  }

  return (
    <CartContext.Provider value={{
      entries,
      phone: session?.phone ?? null,
      ready: rawSession !== null,
      add,
      remove,
      reserve,
      has: (id, period) => entries.some((item) => item.id === id && item.period === period),
      signIn,
      signOut: () => persistSession(null),
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useBookingCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useBookingCart requires BookingCartProvider.");
  return cart;
}
