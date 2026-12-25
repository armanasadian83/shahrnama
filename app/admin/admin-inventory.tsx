"use client";

import { useState } from "react";
import { apiRequest, type ManagedListing, type ReviewStatus } from "../api-client";
import { Icon } from "../icons";
import IranMap from "../iran-map";
import { filterListings, formatLabels, persianNumber, statusLabels } from "../listings";
import {
  adminErrorMessage, persianDate, reviewLabels, type ListingInput,
} from "./admin-api";
import AdminListingForm from "./admin-listing-form";

const reviewStates = Object.keys(reviewLabels) as ReviewStatus[];

export default function AdminInventory({
  mode, listings, onSaved,
}: {
  mode: "listings" | "map";
  listings: ManagedListing[];
  onSaved: (listing: ManagedListing) => void;
}) {
  const [query, setQuery] = useState("");
  const [cityId, setCityId] = useState("");
  const [review, setReview] = useState<ReviewStatus | "all">("all");
  const [selectedId, setSelectedId] = useState("");
  const [editor, setEditor] = useState<"new" | ManagedListing | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const cities = Array.from(new Map(listings.map((item) => [item.cityId, item.city])))
    .sort((a, b) => a[1].localeCompare(b[1], "fa"));
  const visible = filterListings(query, "all", "all", listings).filter((item) =>
    (!cityId || item.cityId === cityId) && (review === "all" || item.reviewStatus === review),
  );
  const selected = visible.find((item) => item.id === selectedId) ?? visible[0];

  async function persist(path: string, method: "POST" | "PATCH", input: Partial<ListingInput> & { reviewStatus?: ReviewStatus }) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const listing = await apiRequest<ManagedListing>(path, { method, data: input });
      onSaved(listing);
      setSelectedId(listing.id);
      if (editor || review !== "all" && review !== listing.reviewStatus) {
        setQuery("");
        setCityId("");
        setReview("all");
      }
      setEditor(null);
      setNotice("تغییرات سازه ذخیره شد.");
    } catch (error) {
      setError(adminErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  function saveListing(input: ListingInput) {
    if (!editor) return;
    if (editor === "new") return persist("/admin/listings", "POST", input);
    return persist("/admin/listings/" + encodeURIComponent(editor.id), "PATCH", input);
  }

  function reviewListing(listing: ManagedListing, reviewStatus: ReviewStatus) {
    return persist("/admin/listings/" + encodeURIComponent(listing.id), "PATCH", { reviewStatus });
  }

  function openEditor(listing: typeof editor) {
    setEditor(listing);
    setError("");
    setNotice("");
  }

  return (
    <section className="admin-panel" aria-label={mode === "map" ? "نقشهٔ سازه‌ها" : "فهرست سازه‌ها"}>
      <div className="admin-panel__heading">
        <h2>{mode === "map" ? "نقشهٔ سازه‌ها" : "فهرست سازه‌ها"}</h2>
        <button className="button button-green" type="button" onClick={() => openEditor("new")} disabled={saving}>
          <Icon name="billboard" size={17} /> افزودن سازه
        </button>
      </div>
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {error && !editor && <p className="admin-alert" role="alert">{error}</p>}
      {editor ? (
        <AdminListingForm
          key={editor === "new" ? "new" : editor.id}
          listing={editor === "new" ? undefined : editor}
          saving={saving}
          error={error}
          onCancel={() => openEditor(null)}
          onSave={saveListing}
        />
      ) : (
        <>
          <div className="admin-filters">
            <label>
              <span className="sr-only">جستجوی سازه</span>
              <span className="admin-search">
                <Icon name="search" size={17} />
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جستجوی نام، شهر یا نشانی" />
              </span>
            </label>
            <label>
              <span className="sr-only">فیلتر شهر</span>
              <select value={cityId} onChange={(event) => setCityId(event.target.value)}>
                <option value="">همهٔ شهرها</option>
                {cities.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">فیلتر وضعیت بررسی</span>
              <select value={review} onChange={(event) => setReview(event.target.value as typeof review)}>
                <option value="all">همهٔ وضعیت‌های بررسی</option>
                {reviewStates.map((status) => <option key={status} value={status}>{reviewLabels[status]}</option>)}
              </select>
            </label>
          </div>
          {mode === "map" ? (
            <div className="admin-map-layout">
              <div className="admin-map">
                <IranMap
                  locations={visible.map((listing) => ({
                    ...listing,
                    review: { status: listing.reviewStatus, label: reviewLabels[listing.reviewStatus] },
                  }))}
                  selectedId={selected?.id}
                  onSelect={setSelectedId}
                />
                <div className="admin-map__legend" aria-label="راهنمای وضعیت سازه">
                  {reviewStates.map((status) => <ReviewBadge key={status} status={status} />)}
                </div>
              </div>
              {selected ? (
                <div className="admin-map__details">
                  <label>
                    سازه
                    <select value={selected.id} onChange={(event) => setSelectedId(event.target.value)}>
                      {visible.map((item) => <option key={item.id} value={item.id}>{item.title} · {item.city}</option>)}
                    </select>
                  </label>
                  <ListingDetails listing={selected} saving={saving} onEdit={openEditor} onReview={reviewListing} />
                </div>
              ) : <p className="admin-empty">سازه‌ای برای نمایش روی نقشه پیدا نشد.</p>}
            </div>
          ) : visible.length ? (
            <>
              <div className="admin-table-scroll">
                <table className="admin-table">
                  <thead><tr><th scope="col">سازه</th><th scope="col">شهر</th><th scope="col">وضعیت بررسی</th><th scope="col">وضعیت اجاره</th><th scope="col">اجارهٔ ماهانه</th></tr></thead>
                  <tbody>{visible.map((item) => (
                    <tr key={item.id} data-selected={selected?.id === item.id}>
                      <td><button className="admin-text-button" type="button" onClick={() => setSelectedId(item.id)} aria-pressed={selected?.id === item.id}>{item.title}</button></td>
                      <td>{item.city}</td>
                      <td><ReviewBadge status={item.reviewStatus} /></td>
                      <td>{statusLabels[item.status]}</td>
                      <td>{persianNumber.format(item.prices.month)} تومان</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              {selected && <ListingDetails listing={selected} saving={saving} onEdit={openEditor} onReview={reviewListing} />}
            </>
          ) : <p className="admin-empty">سازه‌ای با این فیلترها پیدا نشد.</p>}
        </>
      )}
    </section>
  );
}

function ReviewBadge({ status }: { status: ReviewStatus }) {
  return <span className="admin-review" data-review={status}><span aria-hidden="true" />{reviewLabels[status]}</span>;
}

function ListingDetails({
  listing, saving, onEdit, onReview,
}: {
  listing: ManagedListing;
  saving: boolean;
  onEdit: (listing: ManagedListing) => void;
  onReview: (listing: ManagedListing, status: ReviewStatus) => Promise<void>;
}) {
  return (
    <div className="admin-listing-details">
      <div className="admin-listing-details__heading">
        <h3>{listing.title}</h3>
        <ReviewBadge status={listing.reviewStatus} />
      </div>
      <p>{listing.city}، {listing.address}</p>
      <dl>
        <div><dt>نوع سازه</dt><dd>{formatLabels[listing.type]}</dd></div>
        <div><dt>متقاضی</dt><dd><bdi>{listing.submittedBy?.name || listing.submittedBy?.phone || listing.submittedBy?.email || "مدیریت"}</bdi></dd></div>
        <div><dt>تاریخ ثبت</dt><dd>{persianDate.format(new Date(listing.createdAt))}</dd></div>
        <div><dt>مختصات</dt><dd><bdi dir="ltr">{listing.lat.toFixed(5)}, {listing.lng.toFixed(5)}</bdi></dd></div>
      </dl>
      <div className="admin-listing-details__actions">
        <button className="admin-button" type="button" onClick={() => onEdit(listing)} disabled={saving}>ویرایش</button>
        {listing.reviewStatus !== "published" && (
          <button className="button button-green" type="button" onClick={() => void onReview(listing, "published")} disabled={saving}>
            <Icon name="check" size={16} /> انتشار روی نقشه
          </button>
        )}
        {listing.reviewStatus !== "rejected" && (
          <button className="admin-button admin-button--danger" type="button" onClick={() => void onReview(listing, "rejected")} disabled={saving}>
            {listing.reviewStatus === "published" ? "توقف انتشار" : "رد درخواست"}
          </button>
        )}
      </div>
    </div>
  );
}
