import type { Listing } from "./listings";

export type SessionUser = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role: "customer" | "admin";
  createdAt: string;
};

export type ListingDraft = Omit<Listing, "id">;
export type ReviewStatus = "pending" | "published" | "rejected";

export type ManagedListing = Listing & {
  reviewStatus: ReviewStatus;
  createdAt: string;
  updatedAt: string;
  submittedBy: Pick<SessionUser, "id" | "name" | "phone" | "email"> | null;
};

export class ApiError extends Error {
  constructor(readonly status: number) {
    super("API request failed (" + status + ")");
    this.name = "ApiError";
  }
}

export async function apiRequest<Result>(
  path: string,
  { method = "GET", data, signal }: { method?: string; data?: unknown; signal?: AbortSignal } = {},
): Promise<Result> {
  const response = await fetch("/api" + path, {
    method,
    cache: "no-store",
    signal,
    headers: data === undefined ? undefined : { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
  });

  if (!response.ok) throw new ApiError(response.status);
  if (response.status === 204) return undefined as Result;
  return response.json() as Promise<Result>;
}
