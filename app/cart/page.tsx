"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type CartItem = {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  selectedSize: string;
  quantity: number;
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

export default function CartPage() {
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadCart();

    const handleCartUpdate = () => {
      loadCart();
    };

    window.addEventListener("zach-cart-updated", handleCartUpdate);

    return () => {
      window.removeEventListener(
        "zach-cart-updated",
        handleCartUpdate
      );
    };
  }, []);

  function loadCart() {
    try {
      const saved = localStorage.getItem("zach-cart");

      if (!saved) {
        setCart([]);
        setLoaded(true);
        return;
      }

      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        setCart(parsed);
      } else {
        setCart([]);
      }
    } catch {
      setCart([]);
    }

    setLoaded(true);
  }

  function saveCart(updatedCart: CartItem[]) {
    setCart(updatedCart);

    localStorage.setItem(
      "zach-cart",
      JSON.stringify(updatedCart)
    );

    window.dispatchEvent(new Event("zach-cart-updated"));
  }

  function increaseQuantity(index: number) {
    const updated = [...cart];

    updated[index].quantity =
      (updated[index].quantity || 1) + 1;

    saveCart(updated);
  }

  function decreaseQuantity(index: number) {
    const updated = [...cart];

    const currentQuantity =
      updated[index].quantity || 1;

    if (currentQuantity <= 1) {
      removeItem(index);
      return;
    }

    updated[index].quantity = currentQuantity - 1;

    saveCart(updated);
  }

  function removeItem(index: number) {
    const updated = cart.filter((_, i) => i !== index);

    saveCart(updated);
  }

  function goToCheckout() {
    if (cart.length === 0) return;

    router.push("/checkout");
  }

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 1),
    0
  );

  const delivery = subtotal >= 1999 ? 0 : 99;

  const total = subtotal + delivery;

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070707] text-white">
        <LuxuryMotionStyles />
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border border-white/10 border-t-[#d8c5a1]" />

          <p className="mt-5 text-[10px] uppercase tracking-[0.35em] text-white/40">
            Loading bag
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#070707] text-white">
      <LuxuryMotionStyles />

      {/* TOP BAR */}

      <div className="border-b border-white/10 bg-[#0b0b0b] px-5 py-3 text-center text-[9px] tracking-[0.25em] text-white/40">
        FREE SHIPPING ON ORDERS ABOVE ₹1,999
      </div>

      {/* HEADER */}

      <header className="border-b border-white/10 bg-[#070707]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">

          <button
            onClick={() => router.push("/")}
            className="text-[10px] uppercase tracking-widest text-white/50 transition hover:text-white"
          >
            ← Back
          </button>

          <button
            onClick={() => router.push("/")}
            className="font-serif text-3xl tracking-[0.15em]"
          >
            ZACH
          </button>

          <div className="text-[10px] uppercase tracking-widest text-white/40">
            Bag
          </div>

        </div>
      </header>

      {/* CONTENT */}

      <section className="mx-auto max-w-6xl px-5 py-12 lg:px-8 lg:py-16">

        <div className="zach-rise mb-10">
          <p className="text-[9px] uppercase tracking-[0.4em] text-[#cdbb98]">
            Your Selection
          </p>

          <h1 className="mt-3 font-serif text-5xl sm:text-6xl">
            Your Bag
          </h1>

          <p className="mt-3 text-sm text-white/30">
            {cart.length === 0
              ? "Your bag is currently empty."
              : `${cart.length} item${
                  cart.length > 1 ? "s" : ""
                } in your bag.`}
          </p>
        </div>

        {/* EMPTY CART */}

        {cart.length === 0 ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.025] px-6 py-20 text-center">

            <p className="font-serif text-4xl text-white/20">
              Your Bag Is Empty
            </p>

            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-white/30">
              Discover the latest ZACH DARKWEAR pieces
              and add something to your collection.
            </p>

            <button
              onClick={() => router.push("/")}
              className="zach-shine mt-8 rounded-xl bg-[#e5d4b1] px-8 py-4 text-xs font-bold tracking-widest text-black transition active:scale-[0.98] hover:bg-white"
            >
              CONTINUE SHOPPING
            </button>

          </div>
        ) : (

          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">

            {/* ITEMS */}

            <div className="space-y-4">

              {cart.map((item, index) => (

                <div
                  key={`${item.id}-${item.selectedSize}-${index}`}
                  className="rounded-[1.5rem] border border-white/10 bg-white/[0.025] p-4 transition duration-500 hover:-translate-y-0.5 hover:border-[#e5d4b1]/20 hover:shadow-[0_20px_45px_-25px_rgba(229,212,177,0.3)] sm:p-5"
                >

                  <div className="flex gap-4">

                    {/* IMAGE */}

                    <div className="h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-[#111] sm:h-40 sm:w-32">

                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#292929,#090909_65%)]">
                          <span className="font-serif text-5xl italic text-white/10">
                            Z
                          </span>
                        </div>
                      )}

                    </div>

                    {/* DETAILS */}

                    <div className="flex min-w-0 flex-1 flex-col">

                      <div className="flex items-start justify-between gap-3">

                        <div>

                          <p className="font-serif text-xl sm:text-2xl">
                            {item.name}
                          </p>

                          {item.selectedSize && (
                            <p className="mt-2 text-[9px] uppercase tracking-widest text-white/30">
                              Size: {item.selectedSize}
                            </p>
                          )}

                        </div>

                        <button
                          onClick={() => removeItem(index)}
                          className="text-[9px] uppercase tracking-widest text-white/25 transition hover:text-white"
                        >
                          Remove
                        </button>

                      </div>

                      <div className="mt-auto flex flex-wrap items-end justify-between gap-4">

                        {/* QUANTITY */}

                        <div>

                          <p className="mb-2 text-[8px] uppercase tracking-widest text-white/25">
                            Quantity
                          </p>

                          <div className="flex h-10 items-center rounded-lg border border-white/10 transition-colors duration-300 hover:border-white/20">

                            <button
                              onClick={() =>
                                decreaseQuantity(index)
                              }
                              className="flex h-full w-10 items-center justify-center rounded-l-lg text-white/50 transition hover:bg-white/5 hover:text-white"
                            >
                              −
                            </button>

                            <span className="w-8 text-center text-sm">
                              {item.quantity || 1}
                            </span>

                            <button
                              onClick={() =>
                                increaseQuantity(index)
                              }
                              className="flex h-full w-10 items-center justify-center rounded-r-lg text-white/50 transition hover:bg-white/5 hover:text-white"
                            >
                              +
                            </button>

                          </div>

                        </div>

                        {/* PRICE */}

                        <div className="text-right">

                          <p className="text-lg">
                            ₹
                            {(
                              Number(item.price || 0) *
                              Number(item.quantity || 1)
                            ).toLocaleString("en-IN")}
                          </p>

                          <p className="mt-1 text-[9px] text-white/25">
                            ₹
                            {Number(item.price || 0).toLocaleString(
                              "en-IN"
                            )}{" "}
                            each
                          </p>

                        </div>

                      </div>

                    </div>

                  </div>

                </div>

              ))}

            </div>

            {/* SUMMARY */}

            <div className="h-fit rounded-[2rem] border border-white/10 bg-white/[0.025] p-6 lg:sticky lg:top-28">

              <p className="text-[9px] uppercase tracking-[0.35em] text-[#cdbb98]">
                Order Summary
              </p>

              <h2 className="mt-3 font-serif text-3xl">
                Total
              </h2>

              <div className="mt-7 space-y-4 border-y border-white/10 py-6">

                <div className="flex justify-between text-sm">
                  <span className="text-white/40">
                    Subtotal
                  </span>

                  <span>
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-white/40">
                    Delivery
                  </span>

                  <span>
                    {delivery === 0
                      ? "FREE"
                      : `₹${delivery}`}
                  </span>
                </div>

                {delivery > 0 && (
                  <p className="text-[9px] leading-5 text-white/25">
                    Add ₹
                    {(1999 - subtotal).toLocaleString(
                      "en-IN"
                    )}{" "}
                    more to unlock free delivery.
                  </p>
                )}

                <div className="flex justify-between pt-2 text-lg">
                  <span>Total</span>

                  <span>
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>

              </div>

              {/* CHECKOUT */}

              <button
                onClick={goToCheckout}
                className="zach-shine mt-6 w-full rounded-xl bg-[#e5d4b1] py-4 text-xs font-bold tracking-widest text-black transition active:scale-[0.98] hover:bg-white"
              >
                PROCEED TO CHECKOUT
              </button>

              <button
                onClick={() => router.push("/")}
                className="mt-3 w-full rounded-xl border border-white/10 py-4 text-xs tracking-widest text-white/50 transition active:scale-[0.98] hover:border-white/30 hover:text-white"
              >
                CONTINUE SHOPPING
              </button>

              <div className="mt-6 border-t border-white/10 pt-5 text-center">
                <p className="text-[8px] uppercase tracking-widest text-white/20">
                  Secure checkout · Easy returns · Premium quality
                </p>
              </div>

            </div>

          </div>

        )}

      </section>

      {/* FOOTER */}

      <footer className="border-t border-white/10 bg-[#050505] px-5 py-10 text-center">

        <p className="font-serif text-2xl tracking-[0.2em]">
          ZACH
        </p>

        <p className="mt-3 text-[8px] tracking-[0.3em] text-white/20">
          AMERICAN DARKWEAR · EST. 2026
        </p>

      </footer>

    </main>
  );
}
