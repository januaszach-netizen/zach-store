// app/admin/page.tsx

"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  sizes: string[] | null;
  stock: number;
};

type Order = {
  id: string;
  user_id: string | null;
  customer_name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  total: number;
  payment_status: string;
  order_status: string;
  return_status: string;
  replacement_status: string;
  tracking_note: string | null;
  created_at: string;
};

const orderStatuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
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

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("T-Shirts");
  const [imageUrl, setImageUrl] = useState("");
  const [sizes, setSizes] = useState("");
  const [stock, setStock] = useState("");

  async function checkAdmin() {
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
        setMessage(profileError.message);
        setLoading(false);
        return;
      }

      if (profile?.role !== "admin") {
        setAllowed(false);
        setLoading(false);
        return;
      }

      setAllowed(true);

      await Promise.all([loadProducts(), loadOrders()]);
    } catch (error) {
      console.error("ADMIN ERROR:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load admin panel."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Products error: " + error.message);
      return;
    }

    setProducts(data || []);
  }

  async function loadOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Orders error: " + error.message);
      return;
    }

    setOrders(data || []);
  }

  useEffect(() => {
    checkAdmin();
  }, []);

  async function addProduct(e: FormEvent) {
    e.preventDefault();

    setMessage("Adding product...");

    const { error } = await supabase.from("products").insert({
      name,
      description: description || null,
      price: Number(price),
      category,
      image_url: imageUrl || null,
      sizes: sizes
        ? sizes
            .split(",")
            .map((size) => size.trim())
            .filter(Boolean)
        : [],
      stock: Number(stock) || 0,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Product added successfully.");

    setName("");
    setDescription("");
    setPrice("");
    setCategory("T-Shirts");
    setImageUrl("");
    setSizes("");
    setStock("");

    await loadProducts();
  }

  async function deleteProduct(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Product deleted successfully.");

    await loadProducts();
  }

  async function updateOrder(
    id: string,
    field:
      | "order_status"
      | "return_status"
      | "replacement_status"
      | "tracking_note",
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
      setMessage(error.message);
      return;
    }

    setMessage("Order updated successfully.");

    await loadOrders();
  }

  async function acceptOrder(id: string) {
    const confirmed = window.confirm("Accept this order?");

    if (!confirmed) return;

    await updateOrder(id, "order_status", "confirmed");
  }

  async function rejectOrder(id: string) {
    const confirmed = window.confirm(
      "Reject this order? Customer will see it as rejected."
    );

    if (!confirmed) return;

    await updateOrder(id, "order_status", "cancelled");
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
        <p className="text-sm text-white/40">
          Checking admin access...
        </p>
      </main>
    );
  }

  if (!allowed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-white">
        <div className="text-center">
          <p className="text-5xl">🔒</p>

          <h1 className="mt-5 font-serif text-4xl">
            Access Denied
          </h1>

          <p className="mt-3 text-sm text-white/40">
            You don't have permission to access this page.
          </p>

          <a
            href="/"
            className="mt-7 inline-block rounded-full bg-white px-6 py-3 text-sm font-semibold text-black"
          >
            Back to Store
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white">

      {/* HEADER */}

      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
              ZACH
            </p>

            <h1 className="mt-1 font-serif text-3xl">
              Admin Studio
            </h1>

            <p className="mt-1 text-xs text-white/30">
              Manage your store and orders.
            </p>
          </div>

          {/* NAVIGATION BUTTONS */}

          <div className="flex flex-wrap gap-2">

            <a
              href="/admin"
              className="rounded-full bg-[#e5d4b1] px-4 py-2 text-xs font-semibold text-black"
            >
              Admin Studio
            </a>

            <a
              href="/admin/orders"
              className="rounded-full border border-white/10 px-4 py-2 text-xs hover:bg-white hover:text-black"
            >
              Order Management
            </a>

            <a
              href="/"
              className="rounded-full border border-white/10 px-4 py-2 text-xs hover:bg-white hover:text-black"
            >
              View Store
            </a>

            <button
              onClick={logout}
              className="rounded-full border border-white/10 px-4 py-2 text-xs hover:bg-white hover:text-black"
            >
              Logout
            </button>

          </div>

        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10">

        {/* DASHBOARD STATS */}

        <section className="mb-10 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
            <p className="text-[9px] tracking-[0.3em] text-white/30">
              PRODUCTS
            </p>

            <p className="mt-3 text-3xl font-semibold">
              {products.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
            <p className="text-[9px] tracking-[0.3em] text-white/30">
              TOTAL ORDERS
            </p>

            <p className="mt-3 text-3xl font-semibold">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
            <p className="text-[9px] tracking-[0.3em] text-white/30">
              PROCESSING
            </p>

            <p className="mt-3 text-3xl font-semibold">
              {
                orders.filter(
                  (order) =>
                    order.order_status === "processing"
                ).length
              }
            </p>
          </div>

        </section>

        {/* MESSAGE */}

        {message && (
          <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/60">
            {message}
          </div>
        )}

        {/* ORDER MANAGEMENT */}

        <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <div>
              <p className="text-[9px] tracking-[0.35em] text-[#cdbb98]">
                ORDERS
              </p>

              <h2 className="mt-2 font-serif text-4xl">
                Order Management
              </h2>

              <p className="mt-2 text-xs text-white/30">
                Manage delivery, returns and replacements.
              </p>
            </div>

            <a
              href="/admin/orders"
              className="rounded-full border border-white/10 px-5 py-2.5 text-xs hover:bg-white hover:text-black"
            >
              OPEN FULL ORDER MANAGEMENT →
            </a>

          </div>

          <div className="mt-8 space-y-5">

            {orders.length === 0 ? (

              <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
                <p className="text-white/30">
                  No orders yet.
                </p>
              </div>

            ) : (

              orders.slice(0, 10).map((order) => (

                <div
                  key={order.id}
                  className="rounded-2xl border border-white/10 bg-black/30 p-5 sm:p-6"
                >

                  {/* ORDER HEADER */}

                  <div className="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-start lg:justify-between">

                    <div>

                      <p className="text-[9px] tracking-[0.3em] text-[#cdbb98]">
                        ORDER ID
                      </p>

                      <p className="mt-2 break-all text-xs text-white/50">
                        {order.id}
                      </p>

                      <p className="mt-2 text-xs text-white/30">
                        {new Date(
                          order.created_at
                        ).toLocaleString("en-IN")}
                      </p>

                    </div>

                    <div className="lg:text-right">

                      <p className="text-xs text-white/30">
                        Total
                      </p>

                      <p className="text-2xl font-semibold">
                        ₹
                        {Number(order.total).toLocaleString(
                          "en-IN"
                        )}
                      </p>

                      <p className="mt-1 text-xs uppercase tracking-wider text-[#cdbb98]">
                        Payment: {order.payment_status}
                      </p>

                    </div>

                  </div>

                  {/* CUSTOMER */}

                  <div className="mt-6 grid gap-4 md:grid-cols-2">

                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">

                      <p className="text-[9px] tracking-widest text-white/30">
                        CUSTOMER
                      </p>

                      <p className="mt-2 text-sm">
                        {order.customer_name || "Customer"}
                      </p>

                      <p className="mt-1 text-xs text-white/40">
                        {order.phone || "No phone"}
                      </p>

                    </div>

                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">

                      <p className="text-[9px] tracking-widest text-white/30">
                        DELIVERY ADDRESS
                      </p>

                      <p className="mt-2 text-sm text-white/70">
                        {order.address || "No address"}
                      </p>

                      <p className="mt-1 text-xs text-white/40">
                        {order.city || ""}
                        {order.city && order.pincode
                          ? " - "
                          : ""}
                        {order.pincode || ""}
                      </p>

                    </div>

                  </div>

                  {/* CONTROLS */}

                  <div className="mt-6 grid gap-4 md:grid-cols-3">

                    {/* ACCEPT / REJECT */}

                    <div className="md:col-span-3">

                      <label className="text-[9px] tracking-widest text-white/30">
                        ORDER DECISION
                      </label>

                      <div className="mt-2 flex flex-col gap-3 sm:flex-row">

                        <button
                          type="button"
                          onClick={() => acceptOrder(order.id)}
                          className="flex-1 rounded-xl bg-[#e5d4b1] px-5 py-3 text-xs font-bold tracking-widest text-black hover:bg-white"
                        >
                          ✓ ACCEPT ORDER
                        </button>

                        <button
                          type="button"
                          onClick={() => rejectOrder(order.id)}
                          className="flex-1 rounded-xl border border-red-500/30 bg-red-500/5 px-5 py-3 text-xs font-bold tracking-widest text-red-300 hover:bg-red-500/10"
                        >
                          ✕ REJECT ORDER
                        </button>

                      </div>

                    </div>

                    {/* DELIVERY */}

                    <div>

                      <label className="text-[9px] tracking-widest text-white/30">
                        DELIVERY STATUS
                      </label>

                      <select
                        value={order.order_status || "pending"}
                        onChange={(e) =>
                          updateOrder(
                            order.id,
                            "order_status",
                            e.target.value
                          )
                        }
                        className="mt-2 w-full rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none"
                      >

                        {orderStatuses.map((status) => (

                          <option
                            key={status}
                            value={status}
                          >
                            {status
                              .replaceAll("_", " ")
                              .toUpperCase()}
                          </option>

                        ))}

                      </select>

                    </div>

                    {/* RETURN */}

                    <div>

                      <label className="text-[9px] tracking-widest text-white/30">
                        RETURN
                      </label>

                      <select
                        value={order.return_status || "none"}
                        onChange={(e) =>
                          updateOrder(
                            order.id,
                            "return_status",
                            e.target.value
                          )
                        }
                        className="mt-2 w-full rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none"
                      >

                        {returnStatuses.map((status) => (

                          <option
                            key={status}
                            value={status}
                          >
                            {status.toUpperCase()}
                          </option>

                        ))}

                      </select>

                    </div>

                    {/* REPLACEMENT */}

                    <div>

                      <label className="text-[9px] tracking-widest text-white/30">
                        REPLACEMENT
                      </label>

                      <select
                        value={
                          order.replacement_status ||
                          "none"
                        }
                        onChange={(e) =>
                          updateOrder(
                            order.id,
                            "replacement_status",
                            e.target.value
                          )
                        }
                        className="mt-2 w-full rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none"
                      >

                        {replacementStatuses.map(
                          (status) => (

                            <option
                              key={status}
                              value={status}
                            >
                              {status.toUpperCase()}
                            </option>

                          )
                        )}

                      </select>

                    </div>

                  </div>

                  {/* TRACKING NOTE */}

                  <div className="mt-5">

                    <label className="text-[9px] tracking-widest text-white/30">
                      TRACKING NOTE
                    </label>

                    <div className="mt-2 flex flex-col gap-3 sm:flex-row">

                      <input
                        id={`note-${order.id}`}
                        defaultValue={
                          order.tracking_note || ""
                        }
                        placeholder="Example: Your package has left Delhi hub."
                        className="flex-1 rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none focus:border-white/30"
                      />

                      <button
                        type="button"
                        onClick={() => {

                          const input =
                            document.getElementById(
                              `note-${order.id}`
                            ) as HTMLInputElement | null;

                          updateOrder(
                            order.id,
                            "tracking_note",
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

              ))

            )}

          </div>

        </section>

        {/* ADD PRODUCT */}

        <section className="mt-10 rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">

          <div className="mb-8">

            <p className="text-[9px] tracking-[0.35em] text-[#cdbb98]">
              INVENTORY
            </p>

            <h2 className="mt-2 font-serif text-4xl">
              Add New Product
            </h2>

          </div>

          <form
            onSubmit={addProduct}
            className="grid gap-5 md:grid-cols-2"
          >

            {/* NAME */}

            <div>

              <label className="text-xs text-white/50">
                Product Name
              </label>

              <input
                required
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                placeholder="Oversized Black Tee"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/30"
              />

            </div>

            {/* PRICE */}

            <div>

              <label className="text-xs text-white/50">
                Price (₹)
              </label>

              <input
                required
                type="number"
                min="0"
                value={price}
                onChange={(e) =>
                  setPrice(e.target.value)
                }
                placeholder="999"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white/30"
              />

            </div>

            {/* CATEGORY */}

            <div>

              <label className="text-xs text-white/50">
                Category
              </label>

              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value)
                }
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none"
              >

                <option>T-Shirts</option>
                <option>Shirts</option>
                <option>Hoodies</option>
                <option>Bottomwear</option>
                <option>Jeans</option>
                <option>Jackets</option>
                <option>Accessories</option>

              </select>

            </div>

            {/* STOCK */}

            <div>

              <label className="text-xs text-white/50">
                Stock
              </label>

              <input
                required
                type="number"
                min="0"
                value={stock}
                onChange={(e) =>
                  setStock(e.target.value)
                }
                placeholder="20"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none"
              />

            </div>

            {/* IMAGE */}

            <div className="md:col-span-2">

              <label className="text-xs text-white/50">
                Product Image URL
              </label>

              <input
                value={imageUrl}
                onChange={(e) =>
                  setImageUrl(e.target.value)
                }
                placeholder="https://..."
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none"
              />

            </div>

            {/* SIZES */}

            <div>

              <label className="text-xs text-white/50">
                Sizes
              </label>

              <input
                value={sizes}
                onChange={(e) =>
                  setSizes(e.target.value)
                }
                placeholder="S, M, L, XL"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none"
              />

            </div>

            {/* DESCRIPTION */}

            <div>

              <label className="text-xs text-white/50">
                Description
              </label>

              <input
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                placeholder="Premium heavyweight cotton..."
                className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 outline-none"
              />

            </div>

            {/* SUBMIT */}

            <div className="md:col-span-2">

              <button
                type="submit"
                className="rounded-full bg-[#e5d4b1] px-7 py-3 text-sm font-semibold text-black hover:bg-white"
              >
                + Add Product
              </button>

            </div>

          </form>

        </section>

        {/* PRODUCT LIST */}

        <section className="mt-10">

          <div className="flex items-end justify-between">

            <div>

              <p className="text-[9px] tracking-[0.35em] text-[#cdbb98]">
                INVENTORY
              </p>

              <h2 className="mt-2 font-serif text-4xl">
                Your Products
              </h2>

            </div>

            <p className="text-xs text-white/30">
              {products.length} products
            </p>

          </div>

          <div className="mt-7 grid gap-4">

            {products.length === 0 ? (

              <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
                <p className="text-white/30">
                  No products yet.
                </p>
              </div>

            ) : (

              products.map((product) => (

                <div
                  key={product.id}
                  className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:flex-row sm:items-center"
                >

                  {/* IMAGE */}

                  <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-[#151515]">

                    {product.image_url ? (

                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />

                    ) : (

                      <div className="flex h-full items-center justify-center font-serif text-2xl text-white/10">
                        Z
                      </div>

                    )}

                  </div>

                  {/* DETAILS */}

                  <div className="flex-1">

                    <p className="text-[9px] tracking-[0.25em] text-[#cdbb98]">
                      {product.category}
                    </p>

                    <h3 className="mt-1 text-lg font-semibold">
                      {product.name}
                    </h3>

                    <p className="mt-1 text-sm text-white/40">
                      ₹
                      {Number(product.price).toLocaleString(
                        "en-IN"
                      )}
                    </p>

                    <p className="mt-2 text-xs text-white/30">
                      Stock: {product.stock}
                      {" • "}
                      Sizes:{" "}
                      {product.sizes?.join(", ") ||
                        "Not specified"}
                    </p>

                    {product.description && (
                      <p className="mt-2 text-xs text-white/25">
                        {product.description}
                      </p>
                    )}

                  </div>

                  {/* DELETE */}

                  <button
                    onClick={() =>
                      deleteProduct(product.id)
                    }
                    className="rounded-full border border-red-500/20 px-5 py-2 text-xs text-red-300 hover:bg-red-500/10"
                  >
                    Delete
                  </button>

                </div>

              ))

            )}

          </div>

        </section>

      </div>

      {/* FOOTER */}

      <footer className="mt-20 border-t border-white/10 px-5 py-10">

        <div className="mx-auto max-w-7xl text-center">

          <p className="text-[9px] tracking-[0.3em] text-white/25">
            ZACH ADMIN STUDIO
          </p>

          <p className="mt-2 text-sm text-white/40">
            Designed & Developed by Er. Junaid Tasleem
          </p>

        </div>

      </footer>

    </main>
  );
}