import type { Format, Period } from "../listings";

export type DashboardOrder = {
  id: string;
  createdAt: string;
  paidAt: string | null;
  status: "pending" | "paid";
  items: { id: string; title: string; city: string; period: Period; price: number }[];
};

export type Ticket = {
  id: string;
  subject: string;
  message: string;
  createdAt: string;
};

export type Submission = {
  id: string;
  title: string;
  type: Format;
  city: string;
  address: string;
  createdAt: string;
};
