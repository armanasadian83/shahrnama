export type Status = "available" | "rented" | "unavailable";
export type Format = "billboard" | "straboard";
export type Period = "month" | "year";

export type Listing = {
  id: string;
  type: Format;
  title: string;
  city: string;
  cityId: string;
  address: string;
  lat: number;
  lng: number;
  status: Status;
  size: string;
  lighting: string;
  prices: Record<Period, number>;
  images: readonly string[];
  promotion?: { urgent?: boolean; monthlyListPrice?: number };
};

export const media = {
  homeBanner: "/media/tehran-blue-hour.webp",
  hero: "/media/tehran-banner.webp",
  billboard: "/media/billboard.webp",
  straboard: "/media/straboard.webp",
};

export function listingCover(listing: Pick<Listing, "images" | "type">) {
  return listing.images[0] ?? (listing.type === "billboard" ? media.billboard : media.straboard);
}

export const statusLabels: Record<Status, string> = {
  available: "آماده اجاره",
  rented: "اجاره داده شده",
  unavailable: "فعلاً خارج از اجاره",
};

export const formatLabels: Record<Format, string> = {
  billboard: "بیلبورد",
  straboard: "استرابورد",
};

export const periodLabels: Record<Period, string> = {
  month: "ماهانه",
  year: "سالانه",
};

export const persianNumber = new Intl.NumberFormat("fa-IR");

function normalizeSearch(value: string) {
  return value
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .replaceAll("‌", " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function filterListings<T extends Listing>(
  query: string,
  status: Status | "all",
  format: Format | "all",
  inventory: readonly T[],
) {
  const term = normalizeSearch(query);

  return inventory.filter((listing) =>
    (status === "all" || listing.status === status) &&
    (format === "all" || listing.type === format) &&
    normalizeSearch([listing.title, listing.city, listing.address, listing.id].join(" ")).includes(term),
  );
}
