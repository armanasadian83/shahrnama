"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "../icons";
import { periodLabels, persianNumber } from "../listings";
import type { DashboardOrder } from "./dashboard-types";
import "./account-billing.css";

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "long",
  timeZone: "Asia/Tehran",
});

function orderTotal(order: DashboardOrder) {
  return order.items.reduce((sum, item) => sum + item.price, 0);
}

function Money({ amount }: { amount: number }) {
  return <strong className="account-billing__money">{persianNumber.format(amount)} <small>تومان</small></strong>;
}

function RecordDate({ value }: { value: string | null }) {
  if (!value) return <span>در انتظار پرداخت</span>;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? <span>—</span> : <time dateTime={value}>{dateFormatter.format(date)}</time>;
}

function OrderStatus({ status }: { status: DashboardOrder["status"] }) {
  return (
    <span className="account-billing__status" data-status={status}>
      <span aria-hidden="true" />
      {status === "paid" ? "پرداخت‌شده" : "در انتظار پرداخت"}
    </span>
  );
}

function ItemList({ items }: { items: DashboardOrder["items"] }) {
  return (
    <ul className="account-billing__items">
      {items.map((item) => (
        <li key={item.id}>
          <div>
            <strong>{item.title}</strong>
            <span>{item.city} · اجاره {periodLabels[item.period]}</span>
          </div>
          <Money amount={item.price} />
        </li>
      ))}
    </ul>
  );
}

export function OrdersPanel({ orders }: { orders: DashboardOrder[] }) {
  return (
    <section className="account-billing" aria-label="سفارش‌های من">
      {orders.length ? (
        <div className="account-billing__records">
          {orders.map((order) => (
            <details className="account-billing__record" key={order.id}>
              <summary className="account-billing__order-summary">
                <span className="account-billing__order-main">
                  <span className="account-billing__order-heading">
                    <strong>{order.items[0]?.title ?? "سفارش شهرنما"}</strong>
                    <OrderStatus status={order.status} />
                  </span>
                  <span className="account-billing__ref">شماره سفارش <bdi dir="ltr">{order.id}</bdi></span>
                </span>
                <span className="account-billing__metric">
                  <span>تاریخ ثبت</span>
                  <RecordDate value={order.createdAt} />
                </span>
                <span className="account-billing__metric">
                  <span>مبلغ سفارش</span>
                  <Money amount={orderTotal(order)} />
                </span>
                <span className="account-billing__chevron" aria-hidden="true"><Icon name="down" size={18} /></span>
              </summary>
              <div className="account-billing__order-detail">
                <h3>سازه‌های سفارش</h3>
                <ItemList items={order.items} />
              </div>
            </details>
          ))}
        </div>
      ) : (
        <div className="account-billing__empty">
          <h3>هنوز سفارشی ندارید</h3>
          <p>برای رزرو سازه، موقعیت‌ها را روی نقشه ببینید.</p>
          <Link href="/map" className="button button-green"><Icon name="pin" size={17} />نقشه سازه‌ها</Link>
        </div>
      )}
    </section>
  );
}

type FinanceView = "bills" | "receipts";

export function FinancePanel({ orders, requestedInvoiceIds, onRequestInvoice }: {
  orders: DashboardOrder[];
  requestedInvoiceIds: string[];
  onRequestInvoice: (id: string) => void;
}) {
  const [view, setView] = useState<FinanceView>("bills");
  const [notice, setNotice] = useState("");
  const paidOrders = orders.filter(({ status, paidAt }) => status === "paid" && paidAt);
  const due = orders.filter(({ status }) => status === "pending").reduce((sum, order) => sum + orderTotal(order), 0);
  const paid = paidOrders.reduce((sum, order) => sum + orderTotal(order), 0);
  const billsView = view === "bills";
  const records = billsView ? orders : paidOrders;

  return (
    <section className="account-billing" aria-label="سوابق مالی">
      <dl className="account-billing__overview">
        <div><dt>مبلغ در انتظار پرداخت</dt><dd><Money amount={due} /></dd></div>
        <div><dt>جمع پرداخت‌ها</dt><dd><Money amount={paid} /></dd></div>
      </dl>

      <div className="account-billing__history">
        <div className="account-billing__history-header">
          <h3>سوابق مالی</h3>
          <div className="account-billing__switch" role="group" aria-label="نوع سند مالی">
            <button type="button" aria-pressed={billsView} onClick={() => setView("bills")}>صورتحساب‌ها</button>
            <button type="button" aria-pressed={!billsView} onClick={() => setView("receipts")}>رسیدها</button>
          </div>
        </div>

        <p className="sr-only" role="status">{notice}</p>
        {records.length ? (
          <ul className="account-billing__documents">
            {records.map((order) => {
              const requested = requestedInvoiceIds.includes(order.id);

              return (
                <li className="account-billing__document" key={order.id}>
                  <div className="account-billing__document-heading">
                    <div className="account-billing__order-main">
                      <strong>{billsView ? "صورتحساب سفارش" : "رسید پرداخت"}</strong>
                      <span className="account-billing__ref">شماره سفارش <bdi dir="ltr">{order.id}</bdi></span>
                    </div>
                    <OrderStatus status={order.status} />
                  </div>

                  <dl className="account-billing__document-facts">
                    <div><dt>تاریخ صدور صورتحساب</dt><dd><RecordDate value={order.createdAt} /></dd></div>
                    <div><dt>تاریخ پرداخت</dt><dd><RecordDate value={order.paidAt} /></dd></div>
                    <div><dt>{billsView ? "مبلغ صورتحساب" : "مبلغ پرداخت‌شده"}</dt><dd><Money amount={orderTotal(order)} /></dd></div>
                  </dl>

                  <div className="account-billing__document-actions">
                    <details>
                      <summary>جزئیات {billsView ? "صورتحساب" : "رسید"} <Icon name="down" size={15} /></summary>
                      <ItemList items={order.items} />
                    </details>
                    {billsView && (
                      requested ? (
                        <span className="account-billing__request-done"><Icon name="check" size={16} />درخواست فاکتور رسمی ثبت شد</span>
                      ) : (
                        <button
                          className="account-billing__request"
                          type="button"
                          onClick={() => {
                            onRequestInvoice(order.id);
                            setNotice("درخواست آزمایشی فاکتور رسمی برای سفارش " + order.id + " ثبت شد.");
                          }}
                        >
                          درخواست فاکتور رسمی
                        </button>
                      )
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="account-billing__history-empty">
            {billsView ? "هنوز صورتحسابی برای شما ثبت نشده است." : "هنوز رسید پرداختی برای شما ثبت نشده است."}
          </p>
        )}
      </div>
    </section>
  );
}
