"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type CartProduct = {
  id: number;
  name: string;
  price: number | string;
  image_url: string | null;
  quantity?: number;
  selectedSize?: string;
};

function LuxuryMotionStyles() {
  return (
    <style jsx global>{`
      @keyframes zach-rise {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .zach-rise {
        animation: zach-rise 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;
      }

      @keyframes zach-shine {
        from {
          transform: translateX(-130%) skewX(-15deg);
        }
        to {
          transform: translateX(230%) skewX(-15deg);
        }
      }
      .zach-shine {
        position: relative;
        overflow: hidden;
      }
      .zach-shine::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
          100deg,
          transparent 20%,
          rgba(255, 255, 255, 0.18) 50%,
          transparent 80%
        );
        transform: translateX(-130%) skewX(-15deg);
        pointer-events: none;
      }
      .zach-shine:hover::after {
        animation: zach-shine 1s ease;
      }

      @media (prefers-reduced-motion: reduce) {
        .zach-rise,
        .zach-shine::after {
          animation: none !important;
        }
      }

      a:focus-visible,
      button:focus-visible,
      input:focus-visible {
        outline: 2px solid #e5d4b1;
        outline-offset: 2px;
      }
    `}</style>
  );
}

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartProduct[]>([]);
  const [loadingCart, setLoadingCart] = useState(true);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState<"online" | "cod">("online");

  const [paymentReference, setPaymentReference] = useState("");

  const UPI_ID = "6395603037@ptsbi";

  // ==========================================
  // LOAD CART / BUY NOW + FETCH PRICE FROM SUPABASE
  // ==========================================

  useEffect(() => {
    const loadCart = async () => {
      try {
        const buyNow = localStorage.getItem("zach-buy-now");
        const savedCart = localStorage.getItem("zach-cart");

        let items: CartProduct[] = [];

        // BUY NOW gets priority
        if (buyNow) {
          try {
            const parsed = JSON.parse(buyNow);

            if (Array.isArray(parsed) && parsed.length > 0) {
              items = parsed;
            }
          } catch {
            items = [];
          }
        }

        // Otherwise normal cart
        if (items.length === 0 && savedCart) {
          try {
            const parsed = JSON.parse(savedCart);

            if (Array.isArray(parsed)) {
              items = parsed;
            }
          } catch {
            items = [];
          }
        }

        // ------------------------------------------
        // GET PRODUCT IDs
        // ------------------------------------------

        const productIds = items
          .map((item) => Number(item.id))
          .filter((id) => Number.isFinite(id) && id > 0);

        // ------------------------------------------
        // FETCH LATEST PRODUCTS FROM SUPABASE
        // ------------------------------------------

        if (productIds.length > 0) {
          const { data, error } = await supabase
            .from("products")
            .select("id, name, price, image_url")
            .in("id", productIds);

          if (error) {
            console.error(
              "SUPABASE PRODUCT FETCH ERROR:",
              error
            );
          }

          if (data && data.length > 0) {
            items = items.map((item) => {
              const dbProduct = data.find(
                (product) =>
                  Number(product.id) === Number(item.id)
              );

              return {
                ...item,

                id: Number(
                  dbProduct?.id ?? item.id
                ),

                name:
                  dbProduct?.name ??
                  item.name,

                image_url:
                  dbProduct?.image_url ??
                  item.image_url ??
                  null,

                // IMPORTANT:
                // Price now comes directly from Supabase
                price: Number(
                  dbProduct?.price ??
                  item.price ??
                  0
                ),

                quantity: Math.max(
                  1,
                  Number(item.quantity) || 1
                ),
              };
            });
          }
        }

        // ------------------------------------------
        // FINAL NORMALIZATION
        // ------------------------------------------

        const normalized = items.map((item) => ({
          ...item,
          id: Number(item.id),
          price: Number(item.price) || 0,
          quantity: Math.max(
            1,
            Number(item.quantity) || 1
          ),
        }));

        console.log(
          "CHECKOUT PRODUCTS:",
          normalized
        );

        setCart(normalized);
      } catch (error) {
        console.error(
          "CART LOAD ERROR:",
          error
        );

        setCart([]);
      } finally {
        setLoadingCart(false);
      }
    };

    loadCart();
  }, []);

  // ==========================================
  // TOTALS
  // ==========================================

  const subtotal = cart.reduce(
    (total, item) => {
      const price =
        Number(item.price) || 0;

      const quantity = Math.max(
        1,
        Number(item.quantity) || 1
      );

      return total + price * quantity;
    },
    0
  );

  const shipping =
    subtotal === 0 || subtotal >= 1999
      ? 0
      : 99;

  const total =
    subtotal + shipping;

  // ==========================================
  // PLACE ORDER
  // ==========================================

  async function placeOrder(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setMessage("");
    setOrderId("");

    // ------------------------------------------
    // BASIC VALIDATION
    // ------------------------------------------

    if (
      !name.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !pincode.trim()
    ) {
      setMessage(
        "Please fill all delivery details."
      );
      return;
    }

    const cleanPhone =
      phone.replace(/\D/g, "");

    const cleanPincode =
      pincode.replace(/\D/g, "");

    if (cleanPhone.length !== 10) {
      setMessage(
        "Please enter a valid 10-digit phone number."
      );
      return;
    }

    if (cleanPincode.length !== 6) {
      setMessage(
        "Please enter a valid 6-digit pincode."
      );
      return;
    }

    if (cart.length === 0) {
      setMessage(
        "Your bag is empty."
      );
      return;
    }

    // ------------------------------------------
    // ONLINE PAYMENT VALIDATION
    // ------------------------------------------

    if (
      paymentMethod === "online" &&
      !paymentReference.trim()
    ) {
      setMessage(
        "Please enter your UPI transaction/reference number after making the payment."
      );
      return;
    }

    setLoading(true);

    try {
      // ------------------------------------------
      // GET SESSION
      // ------------------------------------------

      const {
        data: { session },
        error: sessionError,
      } =
        await supabase.auth.getSession();

      if (sessionError) {
        console.error(
          "SESSION ERROR:",
          sessionError
        );

        throw new Error(
          "Unable to verify your login session."
        );
      }

      if (!session?.user) {
        setMessage(
          "Your login session has expired. Please sign in again."
        );

        setLoading(false);

        setTimeout(() => {
          window.location.href =
            "/auth?redirect=/checkout";
        }, 800);

        return;
      }

      const user = session.user;

      // ------------------------------------------
      // CREATE ORDER
      // ------------------------------------------

      const {
        data: order,
        error: orderError,
      } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,

          customer_name:
            name.trim(),

          phone:
            cleanPhone,

          address:
            address.trim(),

          city:
            city.trim(),

          pincode:
            cleanPincode,

          total:
            total,

          payment_status:
            paymentMethod === "cod"
              ? "cod"
              : "pending",

          order_status:
            paymentMethod === "cod"
              ? "confirmed"
              : "pending",

          tracking_note:
            paymentMethod === "online"
              ? `UPI Payment Reference: ${paymentReference.trim()}`
              : null,
        })
        .select("id")
        .single();

      if (orderError) {
        console.error(
          "ORDER INSERT ERROR:",
          orderError
        );

        throw orderError;
      }

      if (!order?.id) {
        throw new Error(
          "Order ID was not returned."
        );
      }

      // ------------------------------------------
      // CREATE ORDER ITEMS
      // ------------------------------------------

      const items =
        cart.map((item) => ({
          order_id:
            order.id,

          product_id:
            item.id,

          product_name:
            item.name,

          price:
            Number(item.price) || 0,

          quantity:
            Math.max(
              1,
              Number(item.quantity) || 1
            ),

          size:
            item.selectedSize ||
            null,
        }));

      const {
        error: itemsError,
      } =
        await supabase
          .from("order_items")
          .insert(items);

      if (itemsError) {
        console.error(
          "ORDER ITEMS ERROR:",
          itemsError
        );

        throw itemsError;
      }

      // ------------------------------------------
      // SUCCESS
      // ------------------------------------------

      setOrderId(
        String(order.id)
      );

      setMessage(
        "Order created successfully."
      );

      localStorage.removeItem(
        "zach-cart"
      );

      localStorage.removeItem(
        "zach-buy-now"
      );

      setCart([]);
    } catch (error: any) {
      console.error(
        "FULL ORDER ERROR:",
        error
      );

      let errorMessage =
        "Something went wrong while creating your order.";

      if (error?.message) {
        errorMessage =
          error.message;
      } else if (error?.details) {
        errorMessage =
          error.details;
      } else if (error?.hint) {
        errorMessage =
          error.hint;
      }

      setMessage(
        "ORDER ERROR: " +
          errorMessage
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // LOADING
  // ==========================================

  if (loadingCart) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
        <LuxuryMotionStyles />
        <p className="text-xs tracking-[0.3em] text-white/40">
          LOADING CHECKOUT...
        </p>
      </main>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className="min-h-screen bg-[#080808] px-5 py-10 text-white">
      <LuxuryMotionStyles />
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <div className="mb-10 flex items-center justify-between">
          <a
            href="/"
            className="text-xs tracking-[0.25em] text-white/40 hover:text-white"
          >
            ← BACK TO STORE
          </a>

          <div className="text-right">
            <p className="text-[8px] tracking-[0.4em] text-[#cdbb98]">
              ZACH
            </p>

            <h1 className="font-serif text-2xl">
              Checkout
            </h1>
          </div>
        </div>

        {/* EMPTY / SUCCESS */}

        {cart.length === 0 ? (
          <div className="zach-rise rounded-3xl border border-white/10 bg-white/[0.03] px-6 py-24 text-center">

            {orderId ? (
              <>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#cdbb98]/30">
                  <span className="text-2xl text-[#cdbb98]">
                    ✓
                  </span>
                </div>

                <p className="mt-6 text-[9px] tracking-[0.4em] text-[#cdbb98]">
                  ORDER CREATED
                </p>

                <h2 className="mt-3 font-serif text-4xl">
                  Thank You
                </h2>

                <p className="mx-auto mt-4 max-w-md text-sm text-white/50">
                  Your order has been successfully created.
                </p>

                <div className="mx-auto mt-6 max-w-md rounded-2xl border border-white/10 bg-black/30 p-4">
                  <p className="text-[9px] tracking-widest text-white/30">
                    ORDER ID
                  </p>

                  <p className="mt-2 break-all text-xs text-[#cdbb98]">
                    {orderId}
                  </p>
                </div>

                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <a
                    href="/orders"
                    className="rounded-full border border-white/10 px-8 py-3 text-xs font-bold tracking-widest transition active:scale-[0.98] hover:bg-white hover:text-black"
                  >
                    VIEW MY ORDERS
                  </a>

                  <a
                    href="/"
                    className="zach-shine rounded-full bg-[#e5d4b1] px-8 py-3 text-xs font-bold tracking-widest text-black transition active:scale-[0.98] hover:bg-white"
                  >
                    CONTINUE SHOPPING
                  </a>
                </div>
              </>
            ) : (
              <>
                <h2 className="font-serif text-4xl text-white/40">
                  Your bag is empty.
                </h2>

                <a
                  href="/"
                  className="zach-shine mt-7 inline-block rounded-full bg-[#e5d4b1] px-7 py-3 text-xs font-bold tracking-widest text-black transition active:scale-[0.98] hover:bg-white"
                >
                  SHOP NOW
                </a>
              </>
            )}
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">

            {/* CHECKOUT FORM */}

            <form
              onSubmit={placeOrder}
              className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8"
            >
              <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
                DELIVERY DETAILS
              </p>

              <h2 className="mt-3 font-serif text-3xl">
                Where should we deliver?
              </h2>

              <div className="mt-8 space-y-5">

                {/* NAME */}

                <div>
                  <label className="text-xs text-white/50">
                    Full Name
                  </label>

                  <input
                    required
                    value={name}
                    onChange={(e) =>
                      setName(
                        e.target.value
                      )
                    }
                    placeholder="Your full name"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-[#e5d4b1]/60 transition-colors duration-300"
                  />
                </div>

                {/* PHONE */}

                <div>
                  <label className="text-xs text-white/50">
                    Phone Number
                  </label>

                  <input
                    required
                    value={phone}
                    onChange={(e) =>
                      setPhone(
                        e.target.value.replace(
                          /\D/g,
                          ""
                        )
                      )
                    }
                    placeholder="10-digit mobile number"
                    inputMode="numeric"
                    maxLength={10}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-[#e5d4b1]/60 transition-colors duration-300"
                  />
                </div>

                {/* ADDRESS */}

                <div>
                  <label className="text-xs text-white/50">
                    Address
                  </label>

                  <textarea
                    required
                    value={address}
                    onChange={(e) =>
                      setAddress(
                        e.target.value
                      )
                    }
                    placeholder="House / Street / Area"
                    rows={4}
                    className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-[#e5d4b1]/60 transition-colors duration-300"
                  />
                </div>

                {/* CITY + PINCODE */}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-white/50">
                      City
                    </label>

                    <input
                      required
                      value={city}
                      onChange={(e) =>
                        setCity(
                          e.target.value
                        )
                      }
                      placeholder="City"
                      className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-[#e5d4b1]/60 transition-colors duration-300"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-white/50">
                      Pincode
                    </label>

                    <input
                      required
                      value={pincode}
                      onChange={(e) =>
                        setPincode(
                          e.target.value.replace(
                            /\D/g,
                            ""
                          )
                        )
                      }
                      placeholder="6-digit pincode"
                      inputMode="numeric"
                      maxLength={6}
                      className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-[#e5d4b1]/60 transition-colors duration-300"
                    />
                  </div>
                </div>
              </div>

              {/* PAYMENT METHOD */}

              <div className="mt-8">
                <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
                  PAYMENT METHOD
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">

                  {/* ONLINE */}

                  <button
                    type="button"
                    onClick={() =>
                      setPaymentMethod(
                        "online"
                      )
                    }
                    className={`rounded-2xl border p-4 text-left transition active:scale-[0.98] ${
                      paymentMethod ===
                      "online"
                        ? "border-[#e5d4b1] bg-[#e5d4b1]/10"
                        : "border-white/10 bg-black hover:border-white/25"
                    }`}
                  >
                    <p className="text-sm font-semibold">
                      Pay Online
                    </p>

                    <p className="mt-1 text-xs text-white/40">
                      UPI Payment
                    </p>
                  </button>

                  {/* COD */}

                  <button
                    type="button"
                    onClick={() =>
                      setPaymentMethod(
                        "cod"
                      )
                    }
                    className={`rounded-2xl border p-4 text-left transition active:scale-[0.98] ${
                      paymentMethod ===
                      "cod"
                        ? "border-[#e5d4b1] bg-[#e5d4b1]/10"
                        : "border-white/10 bg-black hover:border-white/25"
                    }`}
                  >
                    <p className="text-sm font-semibold">
                      Cash on Delivery
                    </p>

                    <p className="mt-1 text-xs text-white/40">
                      Pay when your order arrives
                    </p>
                  </button>
                </div>
              </div>

              {/* ONLINE PAYMENT */}

              {paymentMethod ===
                "online" && (
                <div className="mt-6 rounded-3xl border border-[#cdbb98]/20 bg-black/40 p-5 sm:p-6">

                  <div className="text-center">
                    <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
                      UPI PAYMENT
                    </p>

                    <h3 className="mt-2 font-serif text-2xl">
                      Pay ₹
                      {total.toLocaleString(
                        "en-IN"
                      )}
                    </h3>

                    <div className="mx-auto mt-6 flex w-fit items-center justify-center rounded-2xl bg-white p-3">
                      <img
                        src="/payment/paytm-qr.jpg"
                        alt="Paytm UPI QR Code"
                        className="h-56 w-56 object-contain"
                      />
                    </div>

                    <p className="mt-4 text-xs text-white/40">
                      Scan the QR code with your UPI app
                    </p>

                    <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-[9px] tracking-[0.3em] text-white/30">
                        UPI ID
                      </p>

                      <p className="mt-2 break-all text-sm font-semibold text-[#e5d4b1]">
                        {UPI_ID}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(
                            UPI_ID
                          );

                          setMessage(
                            "UPI ID copied."
                          );
                        }}
                        className="mt-3 rounded-full border border-white/10 px-5 py-2 text-[10px] tracking-widest text-white/60 transition active:scale-95 hover:bg-white hover:text-black"
                      >
                        COPY UPI ID
                      </button>
                    </div>
                  </div>

                  {/* REFERENCE */}

                  <div className="mt-6">
                    <label className="text-xs text-white/50">
                      UPI Transaction / Reference Number
                    </label>

                    <input
                      required
                      value={
                        paymentReference
                      }
                      onChange={(e) =>
                        setPaymentReference(
                          e.target.value
                        )
                      }
                      placeholder="Enter payment reference number"
                      className="mt-2 w-full rounded-xl border border-white/10 bg-[#111] px-4 py-3 text-sm outline-none focus:border-[#e5d4b1]/60 transition-colors duration-300"
                    />

                    <p className="mt-2 text-[10px] leading-5 text-white/25">
                      Complete the UPI payment first, then enter your transaction/reference number here.
                    </p>
                  </div>
                </div>
              )}

              {/* PLACE ORDER */}

              <button
                type="submit"
                disabled={loading}
                className="zach-shine mt-8 w-full rounded-xl bg-[#e5d4b1] py-4 text-xs font-bold tracking-widest text-black transition active:scale-[0.98] hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "CREATING ORDER..."
                  : paymentMethod ===
                    "online"
                  ? "CONFIRM PAYMENT & PLACE ORDER"
                  : "PLACE COD ORDER"}
              </button>

              {/* MESSAGE */}

              {message && (
                <p className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center text-xs leading-5 text-white/60">
                  {message}
                </p>
              )}
            </form>

            {/* ORDER SUMMARY */}

            <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.03] p-6 lg:sticky lg:top-8">

              <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
                ORDER SUMMARY
              </p>

              <h2 className="mt-3 font-serif text-3xl">
                Your Bag
              </h2>

              {/* PRODUCTS */}

              <div className="mt-7 space-y-4">
                {cart.map(
                  (item, index) => {
                    const price =
                      Number(
                        item.price
                      ) || 0;

                    const quantity =
                      Math.max(
                        1,
                        Number(
                          item.quantity
                        ) || 1
                      );

                    const itemTotal =
                      price *
                      quantity;

                    return (
                      <div
                        key={`${item.id}-${index}`}
                        className="flex gap-3 border-b border-white/10 pb-4"
                      >
                        <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#151515]">
                          {item.image_url ? (
                            <img
                              src={
                                item.image_url
                              }
                              alt={
                                item.name
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="font-serif text-white/10">
                              Z
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm">
                            {item.name}
                          </p>

                          {item.selectedSize && (
                            <p className="mt-1 text-xs text-white/30">
                              Size:{" "}
                              {
                                item.selectedSize
                              }
                            </p>
                          )}

                          <p className="mt-1 text-xs text-white/40">
                            ₹
                            {price.toLocaleString(
                              "en-IN"
                            )}{" "}
                            ×{" "}
                            {quantity}
                          </p>

                          <p className="mt-1 text-sm text-[#e5d4b1]">
                            ₹
                            {itemTotal.toLocaleString(
                              "en-IN"
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              {/* TOTALS */}

              <div className="mt-7 space-y-3 text-sm">

                <div className="flex justify-between">
                  <span className="text-white/40">
                    Subtotal
                  </span>

                  <span>
                    ₹
                    {subtotal.toLocaleString(
                      "en-IN"
                    )}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-white/40">
                    Shipping
                  </span>

                  <span>
                    {shipping === 0
                      ? "FREE"
                      : `₹${shipping}`}
                  </span>
                </div>

                <div className="flex justify-between border-t border-white/10 pt-4 text-lg">
                  <span>
                    Total
                  </span>

                  <span className="font-semibold">
                    ₹
                    {total.toLocaleString(
                      "en-IN"
                    )}
                  </span>
                </div>
              </div>

              {/* SHIPPING INFO */}

              <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-4">
                <p className="text-[9px] tracking-[0.3em] text-[#cdbb98]">
                  SHIPPING
                </p>

                <p className="mt-2 text-xs leading-5 text-white/35">
                  Free shipping on orders above ₹1,999.
                </p>
              </div>

              <p className="mt-6 text-center text-[9px] leading-5 tracking-wider text-white/25">
                SECURE CHECKOUT · ZACH
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
