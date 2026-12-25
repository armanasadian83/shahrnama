export const formats = ['billboard', 'straboard'] as const;
export const statuses = ['available', 'rented', 'unavailable'] as const;
export const reviewStatuses = ['pending', 'published', 'rejected'] as const;

export type Format = typeof formats[number];
export type Status = typeof statuses[number];
export type ReviewStatus = typeof reviewStatuses[number];

export type Promotion = { urgent?: boolean; monthlyListPrice?: number };

export type ListingData = {
  type: Format;
  title: string;
  city: string;
  cityId: string;
  address: string;
  lat: number;
  lng: number;
  status?: Status;
  size: string;
  lighting: string;
  prices: { month: number; year: number };
  images: readonly string[];
  promotion?: Promotion | null;
};

export type ListingRow = {
  id: string;
  type: Format;
  title: string;
  city: string;
  city_id: string;
  address: string;
  lat: number;
  lng: number;
  status: Status;
  size: string;
  lighting: string;
  monthly_price: string;
  yearly_price: string;
  images: string[];
  urgent: boolean;
  monthly_list_price: string | null;
  review_status: ReviewStatus;
  submitted_by: string | null;
  submitted_by_user?: { id: string; name: string | null; phone: string | null; email: string | null } | null;
  created_at: Date;
  updated_at: Date;
};

export function listingFromRow(row: ListingRow) {
  const promotion = row.urgent || row.monthly_list_price
    ? {
      ...(row.urgent ? { urgent: true } : {}),
      ...(row.monthly_list_price ? { monthlyListPrice: Number(row.monthly_list_price) } : {}),
    }
    : undefined;

  return {
    id: row.id,
    type: row.type,
    title: row.title,
    city: row.city,
    cityId: row.city_id,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    status: row.status,
    size: row.size,
    lighting: row.lighting,
    prices: { month: Number(row.monthly_price), year: Number(row.yearly_price) },
    images: row.images,
    ...(promotion ? { promotion } : {}),
  };
}

export function managedListingFromRow(row: ListingRow) {
  return {
    ...listingFromRow(row),
    reviewStatus: row.review_status,
    submittedBy: row.submitted_by_user ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const insertListingSql = `
  INSERT INTO listings (
    id, type, title, city, city_id, address, lat, lng, status, size, lighting,
    monthly_price, yearly_price, images, urgent, monthly_list_price,
    review_status, submitted_by, reviewed_by, reviewed_at
  ) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19,
    CASE WHEN $19::uuid IS NOT NULL THEN now() END
  )
`;

export function listingValues(
  id: string,
  listing: ListingData,
  reviewStatus: ReviewStatus,
  submittedBy: string | null,
  reviewedBy: string | null,
) {
  return [
    id, listing.type, listing.title, listing.city, listing.cityId, listing.address,
    listing.lat, listing.lng, listing.status ?? 'available', listing.size, listing.lighting,
    listing.prices.month, listing.prices.year, listing.images, listing.promotion?.urgent ?? false,
    listing.promotion?.monthlyListPrice ?? null, reviewStatus, submittedBy, reviewedBy,
  ];
}
