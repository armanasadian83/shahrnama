"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { useBookingCart } from "./booking-cart";
import { BrandMark, Icon } from "./icons";
import IranMap from "./iran-map";
import { findCity, findProvince } from "./location-data";
import LocationPicker from "./location-picker";
import { useLocationPreference } from "./location-preference";
import ListingDialog from "./map/listing-dialog";
import { MapPin } from "./map-pin";
import SuggestedListings from "./suggested-listings";
import "./home-location.css";
import "./hero-motion.css";
import {
  filterListings,
  listingCover,
  formatLabels,

  media,
  periodLabels,
  persianNumber,
  statusLabels,
  type Format,
  type Listing,
  type Period,
  type Status,
} from "./listings";

const links = [
  { href: "#top", label: "خانه" },
  { href: "/map", label: "نقشه سازه‌ها" },
  { href: "#services", label: "خدمات" },
  { href: "#contact", label: "تماس با ما" },
];

const services = [
  {
    format: "straboard",
    image: media.straboard,
    alt: "استرابورد ایستاده در کنار بلوار",
    description: "پوشش گسترده در معابر پرتردد و نقاط کلیدی شهر.",
  },
  {
    format: "billboard",
    image: media.billboard,
    alt: "بیلبورد بزرگ در مسیر یک بزرگراه",
    description: "تبلیغات در مقیاس بزرگ، در مسیرهای اصلی شهر.",
  },
] as const;

const periods: Period[] = ["month", "year"];

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="شهرنما، خانه">
      <BrandMark />
      <span>شهرنما</span>
    </a>
  );
}

function Header({ count, signedIn, locationLabel, onChooseLocation }: {
  count: number;
  signedIn: boolean;
  locationLabel: string;
  onChooseLocation: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header" id="top">
      <div className="shell header-layout">
        <Brand />
        <nav className="site-nav" aria-label="ناوبری اصلی">
          {links.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <button type="button" className="button home-location-button" aria-label={"انتخاب استان و شهر، " + locationLabel} onClick={onChooseLocation}>
          <Icon name="pin" size={17} />
          <span>{locationLabel}</span>
          <Icon name="down" size={13} />
        </button>
        <div className="nav-actions">
          <button type="button" className="icon-button mobile-menu" aria-label={menuOpen ? "بستن منو" : "باز کردن منو"} aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(!menuOpen)}>
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
          <Link href="/cart" className="icon-button cart-button" aria-label={count ? "سبد خرید، " + persianNumber.format(count) + " سازه" : "سبد خرید"}>
            <Icon name="cart" size={23} />
            {count > 0 && <span className="cart-count" aria-hidden="true">{persianNumber.format(count)}</span>}
          </Link>
          <Link className="button button-green login-button" href={signedIn ? "/account" : "/login"}>
            <Icon name="user" size={19} />
            {signedIn ? "حساب من" : "ورود"}
          </Link>
        </div>
        <nav id="mobile-nav" className="mobile-nav" aria-label="ناوبری موبایل" hidden={!menuOpen}>
          {links.map(({ href, label }) => <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}
        </nav>
      </div>
    </header>
  );
}

const trafficCycleSeconds = 12;

// Adjacent lanes use fixed offsets on the same cycle so their spacing
// stays consistent as the road narrows in the distance.
const trafficLanes = [
  { direction: "outbound", lane: "outer", offset: 2.21, vehicles: ["pickup", "rear-hatchback", "crossover"] },
  { direction: "outbound", lane: "inner", offset: 1.56, vehicles: ["crossover", "pickup", "rear-hatchback"] },
  { direction: "inbound", lane: "outer", offset: 3.36, vehicles: ["van", "front-hatchback", "suv"] },
  { direction: "inbound", lane: "inner", offset: 3.81, vehicles: ["suv", "van", "front-hatchback"] },
];

function Hero() {
  const [motionPaused, setMotionPaused] = useState(false);
  const motionAction = motionPaused ? "ادامه حرکت پس‌زمینه" : "توقف حرکت پس‌زمینه";

  return (
    <section className="hero" aria-labelledby="hero-heading" data-motion-paused={motionPaused}>
      <Image className="hero-image" src={media.homeBanner} alt="" fill unoptimized preload />
      <div className="hero-motion" aria-hidden="true">
        <div className="hero-artboard" style={{ "--hero-source": "url(" + media.homeBanner + ")" } as CSSProperties}>
          <div className="hero-cloud-mask">
            <div className="hero-cloud-texture" />
          </div>
          <div className="hero-road-plate" />
          <div className="hero-traffic">
            {trafficLanes.flatMap(({ direction, lane, offset, vehicles }) =>
              vehicles.map((model, index) => (
                <div
                  key={direction + lane + model}
                  className="hero-car"
                  data-direction={direction}
                  data-lane={lane}
                  data-model={model}
                  style={{
                    animationDelay: -(offset + index * trafficCycleSeconds / vehicles.length) + "s",
                    animationDuration: trafficCycleSeconds + "s",
                  }}
                >
                  <span className="hero-car-photo" />
                </div>
              )),
            )}
          </div>
        </div>
      </div>
      <div className="shell hero-frame">
        <div className="hero-content">
          <h1 id="hero-heading">تبلیغات شهری،<br /><span>از یک نقطه شروع می‌شود.</span></h1>
          <p>بیلبورد و استرابورد دلخواهتان را در سراسر ایران روی نقشه پیدا کنید و برای کمپین بعدی رزرو کنید.</p>
          <Link className="button button-lime hero-button" href="/map">
            <Icon name="pin" size={21} />
            جستجو روی نقشه
          </Link>
        </div>
      </div>
      <button
        type="button"
        className="hero-motion-button"
        aria-label={motionAction}
        title={motionAction}
        onClick={() => setMotionPaused((paused) => !paused)}
      >
        <Icon name={motionPaused ? "play" : "pause"} size={18} />
      </button>
    </section>
  );
}

function ListingPanel({ listing, inCart, onAdd, onCart }: {
  listing: Listing;
  inCart: (period: Period) => boolean;
  onAdd: (period: Period) => void;
  onCart: () => void;
}) {
  const [imageIndex, setImageIndex] = useState(0);
  const [period, setPeriod] = useState<Period>("month");
  const available = listing.status === "available";
  const added = inCart(period);
  const imageCount = listing.images.length;
  const activeImage = Math.min(imageIndex, Math.max(0, imageCount - 1));

  function movePhoto(step: number) {
    setImageIndex((index) => (index + step + imageCount) % imageCount);
  }

  return (
    <article className="listing-card" aria-labelledby="listing-title">
      <div className="listing-photo" data-format={listing.type}>
        <Image src={listing.images[activeImage] ?? listingCover(listing)} alt={"تصویر نمونه " + listing.title} fill unoptimized loading="eager" />
        {imageCount > 1 && (
          <div className="photo-controls">
            <button type="button" aria-label="تصویر قبلی" onClick={() => movePhoto(-1)}><Icon name="right" size={16} /></button>
            <span aria-live="polite">{persianNumber.format(activeImage + 1)} / {persianNumber.format(imageCount)}</span>
            <button type="button" aria-label="تصویر بعدی" onClick={() => movePhoto(1)}><Icon name="left" size={16} /></button>
          </div>
        )}
      </div>
      <div className="listing-content">
        <div className="listing-heading">
          <h3 id="listing-title">{listing.title}</h3>
          <span className={"status-pill " + listing.status}><span aria-hidden="true" />{statusLabels[listing.status]}</span>
        </div>
        <div className="listing-address"><Icon name="pin" size={16} />{listing.city}، {listing.address}</div>
        <div className="listing-meta">
          <span><Icon name="size" size={17} />{listing.size}</span>
          <span><Icon name="sun" size={17} />{listing.lighting}</span>
        </div>
        <fieldset className="pricing" disabled={!available}>
          <legend className="sr-only">مدت اجاره</legend>
          {periods.map((option) => (
            <label key={option} className={period === option && available ? "price-option selected" : "price-option"}>
              <input className="sr-only" type="radio" name="rental-period" value={option} checked={period === option} onChange={() => setPeriod(option)} />
              <span className="price-term">اجاره {periodLabels[option]}</span>
              <span className="price-value">{persianNumber.format(listing.prices[option])} <small>تومان</small></span>
            </label>
          ))}
        </fieldset>
        <button type="button" className="button button-green add-button" disabled={!available} onClick={added ? onCart : () => onAdd(period)}>
          <Icon name={added ? "check" : "cart"} size={18} />
          {available ? (added ? "مشاهده سبد خرید" : "افزودن به سبد خرید") : statusLabels[listing.status]}
          {available && <Icon name="left" size={17} />}
        </button>
      </div>
    </article>
  );
}

function Services({ onChoose }: { onChoose: (format: Format) => void }) {
  return (
    <section className="shell services-section" id="services" aria-labelledby="services-heading">
      <div className="section-heading">
        <h2 id="services-heading">خدمات ما</h2>
        <p>برای دیده‌شدن در مسیرهای اصلی و خیابان‌های پرتردد، سازه مناسب کمپین خود را انتخاب کنید.</p>
      </div>
      <div className="service-grid">
        {services.map(({ format, image, alt, description }) => (
          <article className="service-card" data-format={format} key={format}>
            <Image src={image} alt={alt} fill unoptimized loading="eager" fetchPriority="low" />
            <div className="service-content">
              <div>
                <h3>{formatLabels[format]}</h3>
                <p>{description}</p>
              </div>
              <a className="button button-lime service-button" href="#map" onClick={() => onChoose(format)}>
                مشاهده {formatLabels[format]}ها
                <Icon name="arrow" size={17} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Footer({ onChoose }: { onChoose: (format: Format) => void }) {
  return (
    <footer className="site-footer" id="contact">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand />
            <p>شهرنما، جایی برای یافتن و رزرو رسانه‌های تبلیغات شهری در سراسر ایران.</p>
          </div>
          <div className="footer-column">
            <h2>دسترسی سریع</h2>
            {links.slice(0, 3).map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
            <Link href="/admin">پنل مدیریت</Link>
          </div>
          <div className="footer-column">
            <h2>خدمات</h2>
            <a href="#map" onClick={() => onChoose("billboard")}>اجاره بیلبورد</a>
            <a href="#map" onClick={() => onChoose("straboard")}>اجاره استرابورد</a>
          </div>
          <div className="footer-column">
            <h2>ارتباط با شهرنما</h2>
            <div className="footer-email"><Icon name="mail" size={17} /><bdi>hello@shahrnama.example</bdi></div>
            <span className="footer-note">نشانی ایمیل نمونه</span>
          </div>
        </div>
        <p className="footer-note footer-bottom">© شهرنما · نسخه نمایشی رزرو سازه‌های تبلیغاتی</p>
      </div>
    </footer>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [format, setFormat] = useState<Format | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const cart = useBookingCart();
  const { listings, inventoryLoading, inventoryError } = cart;
  const router = useRouter();
  const { selection, saveLocation } = useLocationPreference();
  const [locationOpen, setLocationOpen] = useState(false);
  const [suggestedId, setSuggestedListing] = useState<string | null>(null);
  const suggestedListing = listings.find(({ id }) => id === suggestedId) ?? null;
  const province = findProvince(selection.provinceId);
  const city = findCity(selection.provinceId, selection.cityId);
  const localInventory = city ? listings.filter((listing) => listing.cityId === city.id)
    : province ? listings.filter((listing) => province.cities.some((place) => place.id === listing.cityId))
    : listings;
  const visibleListings = filterListings(query, status, format, localInventory);
  const suggestions = listings
    .filter((listing) => listing.status === "available")
    .sort((a, b) =>
      Number(Boolean(b.promotion)) - Number(Boolean(a.promotion)) ||
      Number(localInventory.includes(b)) - Number(localInventory.includes(a)),
    );
  const selected = visibleListings.find((listing) => listing.id === selectedId) ?? visibleListings[0];

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setFormat("all");
  }

  function addToCart(listing: Listing, period: Period) {
    const destination = cart.add(listing, period);
    if (!destination) return;
    setSuggestedListing(null);
    router.push(destination);
  }

  function chooseFormat(value: Format) {
    resetFilters();
    setFormat(value);
  }

  return (
    <>
      <Header
        count={cart.entries.length}
        signedIn={Boolean(cart.phone)}
        locationLabel={city?.name ?? province?.name ?? "انتخاب استان"}
        onChooseLocation={() => setLocationOpen(true)}
      />
      <main>
        <Hero />
        <SuggestedListings listings={suggestions} loading={inventoryLoading} onSelect={(listing) => setSuggestedListing(listing.id)} />
        <section className="shell map-section" id="map" aria-labelledby="map-heading">
          <div className="section-heading map-heading">
            <div>
              <h2 id="map-heading">سازه‌ها روی نقشه</h2>
              <p>موقعیت، وضعیت اجاره و قیمت سازه‌های تبلیغاتی را در سراسر ایران بررسی کنید.</p>
            </div>
            <div className="map-filters">
              <label className="map-search">
                <span className="sr-only">جستجوی شهر، منطقه یا کد سازه</span>
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جستجوی شهر، منطقه یا کد سازه…" />
                <Icon name="search" size={20} />
              </label>
              <label className="map-status">
                <span className="sr-only">وضعیت اجاره</span>
                <Icon name="filter" size={18} />
                <select value={status} onChange={(event) => setStatus(event.target.value as Status | "all")}>
                  <option value="all">همه وضعیت‌ها</option>
                  <option value="available">آماده اجاره</option>
                  <option value="rented">اجاره داده شده</option>
                  <option value="unavailable">فعلاً خارج از اجاره</option>
                </select>
                <Icon name="down" size={14} />
              </label>
            </div>
          </div>
          {format !== "all" && (
            <button className="format-filter" type="button" onClick={() => setFormat("all")} aria-label={"حذف فیلتر " + formatLabels[format]}>
              {formatLabels[format]}<Icon name="close" size={15} />
            </button>
          )}
          <div className="map-layout">
            <div className="map-well">
              <IranMap locations={visibleListings} selectedId={selected?.id} onSelect={setSelectedId} />
              <ul className="map-legend" aria-label="راهنمای نوع و وضعیت سازه‌ها">
                <li><MapPin type="billboard" width={16} height={20} />بیلبورد</li>
                <li><MapPin type="straboard" width={16} height={20} />استرابورد</li>
                {Object.entries(statusLabels).map(([key, label]) => (
                  <li key={key} className={key}><span aria-hidden="true" />{label}</li>
                ))}
              </ul>
            </div>
            {selected ? (
              <ListingPanel
                key={selected.id}
                listing={selected}
                inCart={(period) => cart.has(selected.id, period)}
                onAdd={(period) => addToCart(selected, period)}
                onCart={() => router.push("/cart")}
              />
            ) : (
              <div className="listing-card no-result" role="status">
                <Icon name="search" size={27} />
                <h3>{inventoryLoading ? "در حال بارگذاری سازه‌ها…" : inventoryError ? "بارگذاری سازه‌ها انجام نشد" : "سازه‌ای پیدا نشد"}</h3>
                {!inventoryLoading && !inventoryError && <p>{localInventory.length ? "عبارت جستجو یا فیلترها را تغییر دهید." : "در این موقعیت هنوز سازه‌ای ثبت نشده است."}</p>}
                {!inventoryLoading && !inventoryError && (localInventory.length ? (
                  <button className="button button-green" type="button" onClick={resetFilters}>پاک کردن فیلترها</button>
                ) : (
                  <button className="button button-green" type="button" onClick={() => setLocationOpen(true)}>تغییر استان و شهر</button>
                ))}
              </div>
            )}
          </div>
        </section>
        <Services onChoose={chooseFormat} />
      </main>
      <Footer onChoose={chooseFormat} />
      <LocationPicker
        open={locationOpen}
        initialProvinceId={selection.provinceId}
        initialCityId={selection.cityId}
        onApply={(nextLocation) => {
          saveLocation(nextLocation);
          resetFilters();
          setLocationOpen(false);
        }}
        onClose={() => setLocationOpen(false)}
      />
      <ListingDialog
        listing={suggestedListing}
        onClose={() => setSuggestedListing(null)}
        hasInCart={cart.has}
        onAdd={addToCart}
        onOpenCart={() => router.push("/cart")}
      />
    </>
  );
}
