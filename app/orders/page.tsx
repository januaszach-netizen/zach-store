"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type Order = {
  id: string;
  user_id: string;
  total: number;
  payment_status: string;
  order_status: string;
  return_status: string;
  replacement_status: string;
  tracking_note: string | null;
  created_at: string;
  updated_at: string;
};

const deliveryStatuses = [
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
];

const paymentStatuses = [
  "pending",
  "paid",
  "failed",
  "cod",
];

const returnStatuses = [
  "none",
  "requested",
  "approved",
  "rejected",
  "completed",
];

const replacementStatuses = [
  "none",
  "requested",
  "approved",
  "rejected",
  "completed",
];

function formatStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function checkAdminAndLoadOrders() {
    setLoading(true);
    setMessage("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/auth";
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profileError) {
        throw new Error(
          "Could not check account role: " + profileError.message
        );
      }

      if (profile?.role !== "admin") {
        setMessage("Access denied. Admin account required.");
        setLoading(false);
        return;
      }

      await loadOrders();
    } catch (error: any) {
      setMessage(
        error?.message || "Something went wrong while loading orders."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id,user_id,total,payment_status,order_status,return_status,replacement_status,tracking_note,created_at,updated_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error("Could not load orders: " + error.message);
    }

    setOrders(data || []);
  }

  useEffect(() => {
    checkAdminAndLoadOrders();
  }, []);

  async function updateOrder(
    id: string,
    updates: Partial<Order>
  ) {
    setSavingId(id);
    setMessage("");

    try {
      const { error } = await supabase
        .from("orders")
        .update(updates)
        .eq("id", id);

      if (error) {
        throw error;
      }

      setMessage("Order updated successfully.");

      await loadOrders();
    } catch (error: any) {
      setMessage(
        error?.message || "Could not update this order."
      );
    } finally {
      setSavingId(null);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
        <p className="text-sm text-white/40">
          Loading admin orders...
        </p>
      </main>
    );
  }

  if (message === "Access denied. Admin account required.") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-white">
        <div className="text-center">
          <p className="text-5xl">🔒</p>

          <h1 className="mt-5 font-serif text-4xl">
            Access Denied
          </h1>

          <p className="mt-3 text-sm text-white/40">
            You don't have permission to access admin orders.
          </p>

          <a
            href="/"
            className="mt-7 inline-block rounded-full bg-white px-6 py-3 text-xs font-bold text-black"
          >
            BACK TO STORE
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      {/* HEADER */}
      <header className="border-b border-white/10 bg-[#080808]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <div>
            <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
              ZACH
            </p>

            <h1 className="mt-1 font-serif text-3xl">
              Order Management
            </h1>

            <p className="mt-1 text-xs text-white/30">
              American Darkwear / Admin Studio
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadOrders}
              className="rounded-full border border-white/10 px-4 py-2 text-xs transition hover:bg-white hover:text-black"
            >
              Refresh
            </button>

            <a
              href="/admin"
              className="rounded-full border border-white/10 px-4 py-2 text-xs transition hover:bg-white hover:text-black"
            >
              Products
            </a>

            <button
              onClick={logout}
              className="rounded-full border border-white/10 px-4 py-2 text-xs transition hover:bg-white hover:text-black"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {/* TITLE */}
        <div className="mb-8">
          <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
            ORDERS
          </p>

          <h2 className="mt-2 font-serif text-5xl">
            Customer Orders
          </h2>

          <p className="mt-3 text-sm text-white/35">
            Manage payments, delivery, returns and replacements.
          </p>
        </div>

        {/* MESSAGE */}
        {message &&
          message !== "Access denied. Admin account required." && (
            <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-sm text-white/60">
              {message}
            </div>
          )}

        {/* STATS */}
        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <p className="text-[9px] tracking-widest text-white/30">
              TOTAL ORDERS
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <p className="text-[9px] tracking-widest text-white/30">
              PENDING
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {
                orders.filter(
                  (order) =>
                    order.order_status === "confirmed" ||
                    order.payment_status === "pending"
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <p className="text-[9px] tracking-widest text-white/30">
              SHIPPED
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {
                orders.filter(
                  (order) =>
                    order.order_status === "shipped" ||
                    order.order_status === "out_for_delivery"
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <p className="text-[9px] tracking-widest text-white/30">
              DELIVERED
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {
                orders.filter(
                  (order) => order.order_status === "delivered"
                ).length
              }
            </p>
          </div>
        </div>

        {/* ORDERS */}
        {orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/10 px-6 py-24 text-center">
            <p className="font-serif text-4xl text-white/25">
              No orders yet.
            </p>

            <p className="mt-3 text-sm text-white/30">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <article
                key={order.id}
                className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025]"
              >
                {/* ORDER HEADER */}
                <div className="border-b border-white/10 px-5 py-5 sm:px-7">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[9px] tracking-[0.35em] text-[#cdbb98]">
                        ORDER ID
                      </p>

                      <p className="mt-2 break-all font-mono text-xs text-white/50">
                        {order.id}
                      </p>

                      <p className="mt-2 text-xs text-white/30">
                        {new Date(
                          order.created_at
                        ).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs text-white/30">
                        Order Total
                      </p>

                      <p className="mt-1 text-2xl font-semibold">
                        ₹
                        {Number(order.total).toLocaleString(
                          "en-IN"
                        )}
                      </p>

                      <p className="mt-1 text-[9px] uppercase tracking-widest text-[#cdbb98]">
                        {formatStatus(order.payment_status)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* ORDER CONTROLS */}
                <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-2">
                  {/* DELIVERY */}
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                    <p className="text-[9px] tracking-[0.3em] text-[#cdbb98]">
                      DELIVERY STATUS
                    </p>

                    <select
                      value={order.order_status}
                      disabled={savingId === order.id}
                      onChange={(e) =>
                        updateOrder(order.id, {
                          order_status: e.target.value,
                        })
                      }
                      className="mt-4 w-full rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none"
                    >
                      {deliveryStatuses.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {deliveryStatuses.map((status, index) => {
                        const currentIndex =
                          deliveryStatuses.indexOf(
                            order.order_status
                          );

                        const completed =
                          currentIndex >= index;

                        return (
                          <div
                            key={status}
                            className={`rounded-full px-3 py-1.5 text-[8px] uppercase tracking-wider ${
                              completed
                                ? "bg-[#e5d4b1] text-black"
                                : "border border-white/10 text-white/25"
                            }`}
                          >
                            {formatStatus(status)}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* PAYMENT */}
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                    <p className="text-[9px] tracking-[0.3em] text-[#cdbb98]">
                      PAYMENT STATUS
                    </p>

                    <select
                      value={order.payment_status}
                      disabled={savingId === order.id}
                      onChange={(e) =>
                        updateOrder(order.id, {
                          payment_status: e.target.value,
                        })
                      }
                      className="mt-4 w-full rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none"
                    >
                      {paymentStatuses.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>

                    <p className="mt-3 text-xs text-white/30">
                      Current:{" "}
                      <span className="text-[#cdbb98]">
                        {formatStatus(order.payment_status)}
                      </span>
                    </p>
                  </div>

                  {/* RETURN */}
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                    <p className="text-[9px] tracking-[0.3em] text-[#cdbb98]">
                      RETURN REQUEST
                    </p>

                    <select
                      value={order.return_status}
                      disabled={savingId === order.id}
                      onChange={(e) =>
                        updateOrder(order.id, {
                          return_status: e.target.value,
                        })
                      }
                      className="mt-4 w-full rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none"
                    >
                      {returnStatuses.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>

                    <p className="mt-3 text-xs text-white/30">
                      Current:{" "}
                      <span className="text-[#cdbb98]">
                        {formatStatus(order.return_status)}
                      </span>
                    </p>
                  </div>

                  {/* REPLACEMENT */}
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                    <p className="text-[9px] tracking-[0.3em] text-[#cdbb98]">
                      REPLACEMENT REQUEST
                    </p>

                    <select
                      value={order.replacement_status}
                      disabled={savingId === order.id}
                      onChange={(e) =>
                        updateOrder(order.id, {
                          replacement_status:
                            e.target.value,
                        })
                      }
                      className="mt-4 w-full rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none"
                    >
                      {replacementStatuses.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>

                    <p className="mt-3 text-xs text-white/30">
                      Current:{" "}
                      <span className="text-[#cdbb98]">
                        {formatStatus(
                          order.replacement_status
                        )}
                      </span>
                    </p>
                  </div>

                  {/* TRACKING NOTE */}
                  <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-black/20 p-5">
                    <p className="text-[9px] tracking-[0.3em] text-[#cdbb98]">
                      DELIVERY / TRACKING NOTE
                    </p>

                    <textarea
                      defaultValue={order.tracking_note || ""}
                      placeholder="Example: Your package has been handed to the delivery partner."
                      rows={4}
                      id={`note-${order.id}`}
                      className="mt-4 w-full resize-none rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none placeholder:text-white/20"
                    />

                    <button
                      type="button"
                      disabled={savingId === order.id}
                      onClick={() => {
                        const textarea =
                          document.getElementById(
                            `note-${order.id}`
                          ) as HTMLTextAreaElement | null;

                        updateOrder(order.id, {
                          tracking_note:
                            textarea?.value || null,
                        });
                      }}
                      className="mt-3 rounded-full bg-[#e5d4b1] px-6 py-3 text-[10px] font-bold tracking-widest text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {savingId === order.id
                        ? "SAVING..."
                        : "SAVE TRACKING NOTE"}
                    </button>
                  </div>
                </div>

                {/* ORDER FOOTER */}
                <div className="border-t border-white/10 bg-black/20 px-5 py-4 sm:px-7">
                  <div className="flex flex-col gap-2 text-[9px] text-white/25 sm:flex-row sm:items-center sm:justify-between">
                    <span>
                      CUSTOMER ID: {order.user_id}
                    </span>

                    <span>
                      LAST UPDATED:{" "}
                      {new Date(
                        order.updated_at
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-white/10 px-5 py-10">
        <div className="mx-auto max-w-7xl text-center">
          <p className="text-[9px] tracking-[0.3em] text-white/20">
            ZACH ADMIN STUDIO
          </p>

          <p className="mt-2 text-xs text-white/30">
            Designed & Developed by Er. Junaid Tasleem
          </p>
        </div>
      </footer>
    </main>
  );
}