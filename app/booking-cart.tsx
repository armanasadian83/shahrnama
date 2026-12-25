"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { apiRequest, type SessionUser } from "./api-client";
import { normalizeMobile } from "./booking-auth";
import { recordDashboardOrder } from "./account/dashboard-data";
import { listingCover, type Listing, type Period } from "./listings";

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
  listings: readonly Listing[];
  inventoryLoading: boolean;
  inventoryError: boolean;
  add: (listing: Listing, period: Period) => string | null;
  remove: (id: string) => void;
  reserve: () => boolean;
  has: (id: string, period: Period) => boolean;
  signIn: (phone: string, code: string, pending?: CartItem) => Promise<void>;
  signOut: () => Promise<void>;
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

function updateItem(items: CartItem[], next: CartItem) {
  return [...items.filter(({ id }) => id !== next.id), next];
}

function getEntries(items: CartItem[], available: ReadonlyMap<string, Listing>): BookingEntry[] {
  return items.flatMap(({ id, period }) => {
    const listing = available.get(id);
    return listing ? [{
      id,
      period,
      title: listing.title,
      city: listing.city,
      image: listingCover(listing),
      price: listing.prices[period],
    }] : [];
  });
}

export function BookingCartProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const rawSession = useSyncExternalStore(subscribe, readStorage, () => null);
  const [verifiedPhone, setVerifiedPhone] = useState<string | null | undefined>();
  const [listings, setListings] = useState<Listing[]>([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  const [inventoryError, setInventoryError] = useState(false);
  const authGeneration = useRef(0);

  useEffect(() => {
    let controller: AbortController | undefined;

    function refresh() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      const generation = ++authGeneration.current;

      void apiRequest<Listing[]>("/listings", { signal }).then((inventory) => {
        if (signal.aborted) return;
        setListings(inventory);
        setInventoryError(false);
        setInventoryLoading(false);
      }).catch(() => {
        if (signal.aborted) return;
        setInventoryError(true);
        setInventoryLoading(false);
      });

      void apiRequest<{ user: SessionUser | null }>("/auth/session", { signal }).then(({ user }) => {
        if (!signal.aborted && generation === authGeneration.current) {
          setVerifiedPhone(user?.role === "customer" ? user.phone : null);
        }
      }).catch(() => {
        if (!signal.aborted && generation === authGeneration.current) setVerifiedPhone(null);
      });
    }

    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      controller?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [pathname]);

  const phone = verifiedPhone ?? null;
  const session = decodeSession(rawSession);
  const available = useMemo(() => new Map(listings.filter((listing) => listing.status === "available")
    .map((listing) => [listing.id, listing])), [listings]);
  const entries = getEntries(phone && session?.phone === phone ? session.items : [], available);

  function currentItems() {
    const stored = decodeSession(readStorage());
    return stored?.phone === phone ? stored.items : [];
  }

  function add(listing: Listing, period: Period) {
    if (!available.has(listing.id)) return null;
    if (!phone) {
      const query = new URLSearchParams({ listing: listing.id, period });
      return "/login?" + query.toString();
    }

    persistSession({ phone, items: updateItem(currentItems(), { id: listing.id, period }) });
    return "/cart";
  }

  async function signIn(phoneNumber: string, code: string, pending?: CartItem) {
    const { user } = await apiRequest<{ user: SessionUser }>("/auth/otp/verify", {
      method: "POST",
      data: { phone: phoneNumber, code },
    });
    if (user.role !== "customer" || !user.phone) throw new Error("Expected a customer session.");

    const stored = decodeSession(readStorage());
    let items = stored?.phone === user.phone ? stored.items : [];
    if (pending && available.has(pending.id)) items = updateItem(items, pending);

    ++authGeneration.current;
    setVerifiedPhone(user.phone);
    persistSession({ phone: user.phone, items });
  }

  async function signOut() {
    await apiRequest("/auth/logout", { method: "POST" });
    ++authGeneration.current;
    setVerifiedPhone(null);
    persistSession(null);
  }

  function remove(id: string) {
    if (phone) persistSession({ phone, items: currentItems().filter((item) => item.id !== id) });
  }

  function reserve() {
    if (!phone || inventoryError) return false;

    const items = getEntries(currentItems(), available)
      .map(({ id, title, city, period, price }) => ({ id, title, city, period, price }));
    if (!items.length) return false;

    recordDashboardOrder(phone, items);
    persistSession({ phone, items: [] });
    return true;
  }

  return (
    <CartContext.Provider value={{
      entries,
      phone,
      ready: rawSession !== null && verifiedPhone !== undefined && !inventoryLoading,
      listings,
      inventoryLoading,
      inventoryError,
      add,
      remove,
      reserve,
      has: (id, period) => entries.some((item) => item.id === id && item.period === period),
      signIn,
      signOut,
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
