import Image from "next/image";
import Link from "next/link";
import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { formatLabels, listingCover, persianNumber, type Listing } from "./listings";
import { MapPin } from "./map-pin";
import "./suggested-listings.css";

type SuggestedListingsProps = {
  listings: readonly Listing[];
  loading: boolean;
  onSelect: (listing: Listing) => void;
};

type SliderDrag = {
  pointerId: number;
  startX: number;
  startScrollLeft: number;
  dragging: boolean;
};

const dragThreshold = 6;
const persianPercent = new Intl.NumberFormat("fa-IR", { style: "percent" });
const trackId = "suggested-listings-track";

export default function SuggestedListings({ listings, loading, onSelect }: SuggestedListingsProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const dragRef = useRef<SliderDrag | null>(null);
  const suppressClickRef = useRef(false);
  const [controls, setControls] = useState({ previous: false, next: false });

  const updateControls = useCallback((track: HTMLUListElement) => {
    const distance = Math.max(0, -track.scrollLeft);
    const previous = distance > 1;
    const next = track.scrollWidth - track.clientWidth - distance > 1;

    setControls((current) =>
      current.previous === previous && current.next === next ? current : { previous, next },
    );
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const observer = new ResizeObserver(() => updateControls(track));
    observer.observe(track);
    return () => observer.disconnect();
  }, [listings.length, updateControls]);

  function scrollByCard(direction: "previous" | "next") {
    const track = trackRef.current;
    const firstItem = track?.firstElementChild;
    if (!track || !firstItem) return;

    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = firstItem.getBoundingClientRect().width + gap;
    track.scrollBy({ left: direction === "next" ? -distance : distance });
  }

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    suppressClickRef.current = false;
    const track = event.currentTarget;
    if (event.pointerType !== "mouse" || !event.isPrimary || event.button !== 0 ||
      track.scrollWidth <= track.clientWidth) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
      dragging: false,
    };
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    if (!drag.dragging) return;

    const track = event.currentTarget;
    delete track.dataset.dragging;
    suppressClickRef.current = true;
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLUListElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!(event.buttons & 1)) {
      endDrag(event);
      return;
    }

    const track = event.currentTarget;
    const delta = event.clientX - drag.startX;
    if (!drag.dragging) {
      if (Math.abs(delta) < dragThreshold) return;

      track.setPointerCapture(event.pointerId);
      track.dataset.dragging = "true";
      drag.dragging = true;
    }

    event.preventDefault();
    track.scrollLeft = drag.startScrollLeft - delta;
  }

  if (!listings.length) {
    return loading ? (
      <section className="shell suggested-listings" aria-labelledby="suggested-listings-heading">
        <div className="section-heading suggested-listings__header">
          <h2 id="suggested-listings-heading">بیلبوردهای پیشنهادی</h2>
        </div>
        <p role="status">در حال بارگذاری سازه‌های پیشنهادی…</p>
      </section>
    ) : null;
  }

  return (
    <section className="shell suggested-listings" aria-labelledby="suggested-listings-heading">
      <div className="section-heading suggested-listings__header">
        <h2 id="suggested-listings-heading">بیلبوردهای پیشنهادی</h2>
        <div className="suggested-listings__controls">
          <button
            type="button"
            aria-label="پیشنهاد قبلی"
            aria-controls={trackId}
            disabled={!controls.previous}
            onClick={() => scrollByCard("previous")}
          >
            <Icon name="right" size={19} />
          </button>
          <button
            type="button"
            aria-label="پیشنهاد بعدی"
            aria-controls={trackId}
            disabled={!controls.next}
            onClick={() => scrollByCard("next")}
          >
            <Icon name="left" size={19} />
          </button>
        </div>
      </div>
      <ul
        className="suggested-listings__track"
        id={trackId}
        dir="rtl"
        aria-label="سازه‌های پیشنهادی"
        tabIndex={0}
        ref={trackRef}
        onScroll={(event) => updateControls(event.currentTarget)}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onPointerLeave={(event) => {
          if (!dragRef.current?.dragging) endDrag(event);
        }}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (event.detail === 0 || !suppressClickRef.current) return;

          suppressClickRef.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {listings.map((listing) => (
          <li key={listing.id}>
            <SuggestedCard listing={listing} onSelect={onSelect} />
          </li>
        ))}
        <li className="suggested-listings__more-slide">
          <Link className="suggested-listings__more" href="/map">
            مشاهده بیشتر
            <Icon name="arrow" size={20} />
          </Link>
        </li>
      </ul>
    </section>
  );
}

function SuggestedCard({ listing, onSelect }: { listing: Listing; onSelect: SuggestedListingsProps["onSelect"] }) {
  const { promotion, prices, type, title, city, address } = listing;
  const monthlyListPrice = promotion?.monthlyListPrice;
  const discount = monthlyListPrice && monthlyListPrice > prices.month
    ? 1 - prices.month / monthlyListPrice
    : 0;

  return (
    <article className="suggested-card" data-format={type}>
      <div className="suggested-card__photo">
        <Image src={listingCover(listing)} alt="" fill unoptimized />
      </div>
      <div className="suggested-card__topbar">
        <span className="suggested-card__type">
          <MapPin type={type} width={16} height={20} />
          {formatLabels[type]}
        </span>
        {(promotion?.urgent || discount > 0) && (
          <div className="suggested-card__promotions">
            {promotion?.urgent && <span className="suggested-card__urgent">فوری</span>}
            {discount > 0 && (
              <span className="suggested-card__discount">{persianPercent.format(discount)} تخفیف</span>
            )}
          </div>
        )}
      </div>

      <div className="suggested-card__body">
        <h3>{title}</h3>
        <p className="suggested-card__location">
          <Icon name="pin" size={14} />
          <span>{city}، {address}</span>
        </p>
        <div className="suggested-card__footer">
          <div className="suggested-card__pricing">
            {discount > 0 && monthlyListPrice !== undefined && (
              <del className="suggested-card__previous-price">
                <span className="sr-only">قیمت پیش از تخفیف </span>
                {persianNumber.format(monthlyListPrice)} تومان
              </del>
            )}
            <strong className="suggested-card__price">
              {persianNumber.format(prices.month)} <small>تومان در ماه</small>
            </strong>
          </div>
          <span className="suggested-card__action" aria-hidden="true">
            جزئیات
            <Icon name="arrow" size={16} />
          </span>
        </div>
      </div>

      <button
        className="suggested-card__open"
        type="button"
        onClick={() => onSelect(listing)}
        aria-label={"مشاهده جزئیات " + title}
      />
    </article>
  );
}
