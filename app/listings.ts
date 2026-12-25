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

const billboardPhotos = [media.billboard, media.hero];
const straboardPhotos = [media.straboard];

export const listings: Listing[] = [
  {
    id: "tehran-01",
    type: "billboard",
    title: "بیلبورد بزرگراه همت",
    city: "تهران",
    cityId: "tehran",
    address: "بزرگراه شهید همت، محدوده شهرک غرب",
    lat: 35.758,
    lng: 51.358,
    status: "available",
    size: "۱۲ × ۴ متر",
    lighting: "نورپردازی شب",
    prices: { month: 85000000, year: 900000000 },
    promotion: { urgent: true, monthlyListPrice: 100000000 },
    images: billboardPhotos,
  },
  {
    id: "isfahan-01",
    type: "straboard",
    title: "استرابورد چهارباغ بالا",
    city: "اصفهان",
    cityId: "isfahan",
    address: "چهارباغ بالا، نزدیک میدان آزادی",
    lat: 32.627,
    lng: 51.669,
    status: "available",
    size: "۳ × ۴ متر",
    lighting: "نورپردازی شب",
    prices: { month: 32000000, year: 340000000 },
    promotion: { urgent: true },
    images: straboardPhotos,
  },
  {
    id: "mashhad-01",
    type: "billboard",
    title: "بیلبورد بزرگراه وکیل‌آباد",
    city: "مشهد",
    cityId: "mashhad",
    address: "بزرگراه وکیل‌آباد، محدوده پل نمایشگاه",
    lat: 36.333,
    lng: 59.488,
    status: "rented",
    size: "۱۰ × ۴ متر",
    lighting: "نورپردازی شب",
    prices: { month: 64000000, year: 680000000 },
    images: billboardPhotos,
  },
  {
    id: "shiraz-01",
    type: "straboard",
    title: "استرابورد بلوار چمران",
    city: "شیراز",
    cityId: "shiraz",
    address: "بلوار شهید چمران، محدوده پل معالی‌آباد",
    lat: 29.675,
    lng: 52.484,
    status: "available",
    size: "۳ × ۴ متر",
    lighting: "نورپردازی شب",
    prices: { month: 27000000, year: 285000000 },
    images: straboardPhotos,
  },
  {
    id: "tabriz-01",
    type: "billboard",
    title: "بیلبورد اتوبان کسایی",
    city: "تبریز",
    cityId: "tabriz",
    address: "اتوبان شهید کسایی، محدوده ائل‌گلی",
    lat: 38.017,
    lng: 46.367,
    status: "unavailable",
    size: "۱۲ × ۴ متر",
    lighting: "نورپردازی شب",
    prices: { month: 49000000, year: 520000000 },
    images: billboardPhotos,
  },
  {
    id: "rasht-01",
    type: "straboard",
    title: "استرابورد بلوار گیلان",
    city: "رشت",
    cityId: "rasht",
    address: "گلسار، بلوار گیلان",
    lat: 37.301,
    lng: 49.587,
    status: "rented",
    size: "۲ × ۳ متر",
    lighting: "بدون نورپردازی",
    prices: { month: 21000000, year: 225000000 },
    images: straboardPhotos,
  },
  {
    id: "bandar-01",
    type: "billboard",
    title: "بیلبورد بلوار ساحلی",
    city: "بندرعباس",
    cityId: "bandar-abbas",
    address: "بلوار ساحلی، محدوده پارک غدیر",
    lat: 27.176,
    lng: 56.283,
    status: "available",
    size: "۱۰ × ۴ متر",
    lighting: "نورپردازی شب",
    prices: { month: 42000000, year: 450000000 },
    promotion: { monthlyListPrice: 50000000 },
    images: [media.hero, media.billboard],
  },
  {
    id: "tehran-02",
    type: "billboard",
    title: "بیلبورد میدان آزادی",
    city: "تهران",
    cityId: "tehran",
    address: "میدان آزادی، ورودی خیابان آزادی",
    lat: 35.6996,
    lng: 51.3403,
    status: "available",
    size: "۱۴ × ۵ متر",
    lighting: "نورپردازی شب",
    prices: { month: 76000000, year: 810000000 },
    images: ["/media/listing-azadi.webp", media.billboard],
  },
  {
    id: "shiraz-02",
    type: "straboard",
    title: "استرابورد شهرک گلستان",
    city: "شیراز",
    cityId: "shiraz",
    address: "شهرک گلستان، حاشیه بلوار علامه دهخدا",
    lat: 29.7336,
    lng: 52.4242,
    status: "available",
    size: "۳ × ۴ متر",
    lighting: "نورپردازی شب",
    prices: { month: 24000000, year: 255000000 },
    images: ["/media/listing-golestan.webp", media.straboard],
  },
  {
    id: "rasht-02",
    type: "billboard",
    title: "بیلبورد بلوار گلسار",
    city: "رشت",
    cityId: "rasht",
    address: "بلوار گلسار، حوالی میدان صابرین",
    lat: 37.3058,
    lng: 49.5747,
    status: "available",
    size: "۱۰ × ۴ متر",
    lighting: "نورپردازی شب",
    prices: { month: 37000000, year: 395000000 },
    images: ["/media/listing-golsar.webp", media.billboard],
  },
];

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

export function filterListings(
  query: string,
  status: Status | "all",
  format: Format | "all",
  inventory: readonly Listing[] = listings,
) {
  const term = normalizeSearch(query);

  return inventory.filter((listing) =>
    (status === "all" || listing.status === status) &&
    (format === "all" || listing.type === format) &&
    normalizeSearch([listing.title, listing.city, listing.address, listing.id].join(" ")).includes(term),
  );
}
