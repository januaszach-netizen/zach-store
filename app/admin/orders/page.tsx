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
};

const statusOptions = [
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
];

const returnOptions = [
  "none",
  "requested",
  "approved",
  "rejected",
  "completed",
];

const replacementOptions = [
  "none",
  "requested",
  "approved",
  "rejected",
  "completed",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadOrders() {
    try {
      setLoading(true);
      setMessage("");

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
        throw new Error(profileError.message);
      }

      if (profile?.role !== "admin") {
        setMessage("Access denied. Admin account required.");
        return;
      }

      const { data, error } = await supabase
        .from("orders")
        .select(
          "id,user_id,total,payment_status,order_status,return_status,replacement_status,tracking_note,created_at"
        )
        .order("created_at", { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      setOrders(data || []);
    } catch (error) {
      console.error("ADMIN ORDERS ERROR:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function updateOrder(
    id: string,
    field: "order_status" | "return_status" | "replacement_status",
    value: string
  ) {
    setMessage("Updating order...");

    const { error } = await supabase
      .from("orders")
      .update({
        [field]: value,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("UPDATE ERROR:", error);
      setMessage(error.message);
      return;
    }

    setMessage("Order updated successfully.");

    setOrders((current) =>
      current.map((order) =>
        order.id === id
          ? {
              ...order,
              [field]: value,
            }
          : order
      )
    );
  }

  async function updateTrackingNote(
    id: string,
    trackingNote: string
  ) {
    const { error } = await supabase
      .from("orders")
      .update({
        tracking_note: trackingNote,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Delivery note updated.");

    setOrders((current) =>
      current.map((order) =>
        order.id === id
          ? {
              ...order,
              tracking_note: trackingNote,
            }
          : order
      )
    );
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

  return (
    <main className="min-h-screen bg-[#080808] px-5 py-10 text-white">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="mb-10 border-b border-white/10 pb-7">

          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

            {/* BRAND */}
            <div>
              <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
                ZACH
              </p>

              <h1 className="mt-2 font-serif text-4xl">
                Order Management
              </h1>

              <p className="mt-2 text-xs text-white/35">
                Manage delivery, returns and replacements.
              </p>
            </div>

            {/* ADMIN NAVIGATION */}
            <nav className="flex flex-wrap gap-2">

              <a
                href="/admin"
                className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-medium transition hover:bg-white hover:text-black"
              >
                Admin Studio
              </a>

              <a
                href="/admin/orders"
                className="rounded-full border border-[#e5d4b1]/40 bg-[#e5d4b1] px-5 py-2.5 text-xs font-semibold text-black"
              >
                Order Management
              </a>

              <a
                href="/"
                className="rounded-full border border-white/10 px-5 py-2.5 text-xs transition hover:bg-white hover:text-black"
              >
                View Store
              </a>

              <button
                onClick={logout}
                className="rounded-full border border-white/10 px-5 py-2.5 text-xs transition hover:bg-white hover:text-black"
              >
                Logout
              </button>

            </nav>

          </div>

        </header>

        {/* MESSAGE */}
        {message && (
          <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/60">
            {message}
          </div>
        )}

        {/* STATS */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-[9px] tracking-widest text-white/30">
              TOTAL ORDERS
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-[9px] tracking-widest text-white/30">
              PROCESSING
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {
                orders.filter(
                  (order) =>
                    order.order_status === "processing"
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-[9px] tracking-widest text-white/30">
              DELIVERED
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {
                orders.filter(
                  (order) =>
                    order.order_status === "delivered"
                ).length
              }
            </p>
          </div>

        </div>

        {/* ORDERS */}
        {orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/10 p-16 text-center">
            <p className="font-serif text-3xl text-white/25">
              No orders found.
            </p>
          </div>
        ) : (
          <div className="space-y-6">

            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8"
              >

                {/* ORDER HEADER */}
                <div className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center lg:justify-between">

                  <div>
                    <p className="text-[9px] tracking-[0.3em] text-[#cdbb98]">
                      ORDER ID
                    </p>

                    <p className="mt-2 break-all text-xs text-white/50">
                      {order.id}
                    </p>

                    <p className="mt-2 break-all text-[10px] text-white/30">
                      Customer ID: {order.user_id}
                    </p>

                    <p className="mt-2 text-xs text-white/25">
                      {new Date(order.created_at).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>

                  <div className="lg:text-right">

                    <p className="text-xs text-white/30">
                      Order Total
                    </p>

                    <p className="mt-1 text-2xl font-semibold">
                      ₹{Number(order.total).toLocaleString("en-IN")}
                    </p>

                    <p className="mt-2 text-xs uppercase tracking-widest text-[#cdbb98]">
                      {order.payment_status}
                    </p>

                  </div>

                </div>

                {/* DELIVERY STATUS */}
                <div className="mt-7">

                  <p className="text-[9px] tracking-[0.35em] text-[#cdbb98]">
                    DELIVERY STATUS
                  </p>

                  <select
                    value={order.order_status}
                    onChange={(e) =>
                      updateOrder(
                        order.id,
                        "order_status",
                        e.target.value
                      )
                    }
                    className="mt-3 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-white/30"
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status
                          .replaceAll("_", " ")
                          .toUpperCase()}
                      </option>
                    ))}
                  </select>

                </div>

                {/* RETURN / REPLACEMENT */}
                <div className="mt-7 grid gap-5 md:grid-cols-2">

                  <div>
                    <p className="text-[9px] tracking-[0.35em] text-[#cdbb98]">
                      RETURN
                    </p>

                    <select
                      value={order.return_status}
                      onChange={(e) =>
                        updateOrder(
                          order.id,
                          "return_status",
                          e.target.value
                        )
                      }
                      className="mt-3 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-white/30"
                    >
                      {returnOptions.map((status) => (
                        <option key={status} value={status}>
                          {status.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <p className="text-[9px] tracking-[0.35em] text-[#cdbb98]">
                      REPLACEMENT
                    </p>

                    <select
                      value={order.replacement_status}
                      onChange={(e) =>
                        updateOrder(
                          order.id,
                          "replacement_status",
                          e.target.value
                        )
                      }
                      className="mt-3 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-white/30"
                    >
                      {replacementOptions.map((status) => (
                        <option key={status} value={status}>
                          {status.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                {/* DELIVERY NOTE */}
                <div className="mt-7">

                  <p className="text-[9px] tracking-[0.35em] text-[#cdbb98]">
                    DELIVERY NOTE
                  </p>

                  <div className="mt-3 flex flex-col gap-3 sm:flex-row">

                    <input
                      defaultValue={order.tracking_note || ""}
                      id={`note-${order.id}`}
                      placeholder="Example: Arriving tomorrow..."
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-white/30"
                    />

                    <button
                      onClick={() => {
                        const input = document.getElementById(
                          `note-${order.id}`
                        ) as HTMLInputElement | null;

                        updateTrackingNote(
                          order.id,
                          input?.value || ""
                        );
                      }}
                      className="rounded-xl bg-[#e5d4b1] px-6 py-3 text-xs font-bold tracking-widest text-black hover:bg-white"
                    >
                      SAVE NOTE
                    </button>

                  </div>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}