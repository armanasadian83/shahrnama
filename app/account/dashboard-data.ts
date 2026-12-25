import { listings } from "../listings";
import type { VerifiedProfile } from "./account-profile";
import type { DashboardOrder, Submission, Ticket } from "./dashboard-types";

type DashboardData = {
  profile: VerifiedProfile | null;
  orders: DashboardOrder[];
  requestedInvoiceIds: string[];
  tickets: Ticket[];
  submissions: Submission[];
};

const sampleListing = listings[0];
const emptyDashboard: DashboardData = {
  profile: null,
  orders: [{
    id: "SH-1001",
    createdAt: "2026-03-26T09:00:00.000Z",
    paidAt: "2026-03-29T11:00:00.000Z",
    status: "paid",
    items: [{
      id: sampleListing.id,
      title: sampleListing.title,
      city: sampleListing.city,
      period: "month",
      price: sampleListing.prices.month,
    }],
  }],
  requestedInvoiceIds: [],
  tickets: [],
  submissions: [],
};

const dashboardKey = "shahrnama-dashboard-v1";
const updateEvent = dashboardKey + "-change";
const memoryFallback = new Map<string, string>();

export function dashboardSnapshot(phone: string) {
  const key = dashboardKey + "-" + phone;
  const fallback = memoryFallback.get(key);
  if (fallback !== undefined) return fallback;
  try {
    return window.sessionStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function subscribeToDashboard(onChange: () => void) {
  window.addEventListener(updateEvent, onChange);
  return () => window.removeEventListener(updateEvent, onChange);
}

export function readDashboard(snapshot: string): DashboardData {
  if (!snapshot) return emptyDashboard;
  try {
    const data = JSON.parse(snapshot) as Partial<DashboardData> | null;
    return {
      profile: data?.profile ?? null,
      orders: Array.isArray(data?.orders) ? data.orders : emptyDashboard.orders,
      requestedInvoiceIds: Array.isArray(data?.requestedInvoiceIds) ? data.requestedInvoiceIds : [],
      tickets: Array.isArray(data?.tickets) ? data.tickets : [],
      submissions: Array.isArray(data?.submissions) ? data.submissions : [],
    };
  } catch {
    return emptyDashboard;
  }
}

export function updateDashboard(phone: string, update: (data: DashboardData) => DashboardData) {
  const key = dashboardKey + "-" + phone;
  const value = JSON.stringify(update(readDashboard(dashboardSnapshot(phone))));
  try {
    window.sessionStorage.setItem(key, value);
    memoryFallback.delete(key);
  } catch {
    memoryFallback.set(key, value);
  }
  window.dispatchEvent(new Event(updateEvent));
}

export function recordDashboardOrder(phone: string, items: DashboardOrder["items"]) {
  const code = crypto.randomUUID().slice(0, 13).replace("-", "").toUpperCase();
  const order: DashboardOrder = {
    id: "SH-" + code,
    createdAt: new Date().toISOString(),
    paidAt: null,
    status: "pending",
    items,
  };
  updateDashboard(phone, (data) => ({ ...data, orders: [order, ...data.orders] }));
}
