"use client";

import { useState, type FormEvent } from "react";
import type { ManagedListing } from "../api-client";
import { Icon } from "../icons";
import { formatLabels, statusLabels, type Format, type Status } from "../listings";
import { provinces } from "../location-data";
import type { ListingInput } from "./admin-api";

const allCities = provinces.flatMap((province) => province.cities);
const coordinatePattern = { minLat: 24, maxLat: 40, minLng: 43, maxLng: 64 };

export default function AdminListingForm({
  listing, saving, error, onCancel, onSave,
}: {
  listing?: ManagedListing;
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSave: (input: ListingInput) => void | Promise<void>;
}) {
  const [cityId, setCityId] = useState(listing?.cityId ?? "");
  const [lat, setLat] = useState(listing?.lat.toString() ?? "");
  const [lng, setLng] = useState(listing?.lng.toString() ?? "");
  const [formError, setFormError] = useState("");

  function selectCity(id: string) {
    const city = allCities.find((item) => item.id === id);
    setCityId(id);
    setLat(city?.lat.toString() ?? "");
    setLng(city?.lng.toString() ?? "");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? "").trim();
    const city = allCities.find((item) => item.id === cityId);
    if (!city) return;

    const images = value("images").split(/\r?\n/).map((image) => image.trim()).filter(Boolean);
    if (images.length > 8 || images.some((image) => !/^\/media\/[a-zA-Z0-9._/-]+$/.test(image) && !/^https:\/\/[^/\s]+\S*$/.test(image))) {
      setFormError("حداکثر ۸ نشانی معتبر با https:// یا مسیر /media/ وارد کنید.");
      return;
    }
    const monthlyListPrice = value("monthlyListPrice") ? Number(value("monthlyListPrice")) : undefined;
    const month = Number(value("month"));
    if (monthlyListPrice !== undefined && monthlyListPrice <= month) {
      setFormError("قیمت پیش از تخفیف باید از اجارهٔ ماهانه بیشتر باشد.");
      return;
    }
    const urgent = fields.get("urgent") === "on";
    setFormError("");
    void onSave({
      type: value("type") as Format,
      title: value("title"),
      city: city.name,
      cityId: city.id,
      address: value("address"),
      lat: Number(lat),
      lng: Number(lng),
      status: value("status") as Status,
      size: value("size"),
      lighting: value("lighting"),
      prices: { month, year: Number(value("year")) },
      images,
      promotion: urgent || monthlyListPrice !== undefined ? { urgent, monthlyListPrice } : listing ? null : undefined,
    });
  }

  return (
    <form className="admin-form admin-form--listing" onSubmit={submit}>
      <fieldset disabled={saving}>
        <legend>{listing ? "ویرایش سازه" : "ثبت سازهٔ جدید"}</legend>
        <div className="admin-form__grid">
          <label className="admin-field--wide">عنوان<input name="title" defaultValue={listing?.title} required maxLength={120} /></label>
          <label>نوع سازه<select name="type" defaultValue={listing?.type ?? "billboard"}>{Object.entries(formatLabels).map(([type, label]) => <option key={type} value={type}>{label}</option>)}</select></label>
          <label>وضعیت اجاره<select name="status" defaultValue={listing?.status ?? "available"}>{Object.entries(statusLabels).map(([status, label]) => <option key={status} value={status}>{label}</option>)}</select></label>
          <label className="admin-field--wide">
            شهر
            <select value={cityId} onChange={(event) => selectCity(event.target.value)} required>
              <option value="">شهر را انتخاب کنید</option>
              {provinces.map((province) => (
                <optgroup key={province.id} label={province.name}>
                  {province.cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="admin-field--wide">نشانی<input name="address" defaultValue={listing?.address} required maxLength={250} /></label>
          <label>
            عرض جغرافیایی
            <input aria-describedby="admin-coordinates-hint" type="number" dir="ltr" step="any" min={coordinatePattern.minLat} max={coordinatePattern.maxLat} value={lat} onChange={(event) => setLat(event.target.value)} required />
          </label>
          <label>
            طول جغرافیایی
            <input aria-describedby="admin-coordinates-hint" type="number" dir="ltr" step="any" min={coordinatePattern.minLng} max={coordinatePattern.maxLng} value={lng} onChange={(event) => setLng(event.target.value)} required />
          </label>
          <p id="admin-coordinates-hint" className="admin-field--wide admin-help">با انتخاب شهر، مختصات مرکز شهر درج می‌شود. برای ثبت سازه، مختصات دقیق آن را وارد کنید.</p>
          <label>ابعاد<input name="size" defaultValue={listing?.size} placeholder="۱۲ × ۴ متر" required maxLength={60} /></label>
          <label>نورپردازی<input name="lighting" defaultValue={listing?.lighting} placeholder="نورپردازی شب" required maxLength={120} /></label>
          <label>اجارهٔ ماهانه (تومان)<input name="month" type="number" dir="ltr" min="1" max="1000000000000" step="1" defaultValue={listing?.prices.month} required /></label>
          <label>اجارهٔ سالانه (تومان)<input name="year" type="number" dir="ltr" min="1" max="1000000000000" step="1" defaultValue={listing?.prices.year} required /></label>
          <label>قیمت ماهانه پیش از تخفیف<input name="monthlyListPrice" type="number" dir="ltr" min="1" max="1000000000000" step="1" defaultValue={listing?.promotion?.monthlyListPrice || undefined} /></label>
          <label className="admin-checkbox"><input type="checkbox" name="urgent" defaultChecked={listing?.promotion?.urgent} /> نمایش برچسب فوری</label>
          <label className="admin-field--wide">نشانی تصاویر، هر سطر یک تصویر<textarea name="images" dir="ltr" rows={3} defaultValue={listing?.images.join("\n")} placeholder="https://…" /></label>
        </div>
      </fieldset>
      {(formError || error) && <p className="admin-alert" role="alert">{formError || error}</p>}
      <div className="admin-listing-details__actions">
        <button className="button button-green" type="submit" disabled={saving}><Icon name="check" size={17} />{saving ? "در حال ذخیره…" : "ذخیرهٔ سازه"}</button>
        <button className="admin-button" type="button" onClick={onCancel} disabled={saving}>انصراف</button>
      </div>
    </form>
  );
}
