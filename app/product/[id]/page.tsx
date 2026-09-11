"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useParams, useRouter } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number | string;
  category: string;
  image_url: string | null;
  sizes: string[] | null;
  stock: number;

  material?: string | null;
  discount?: number | null;
  original_price?: number | null;
};

const fallbackProducts: Product[] = [
  {
    id: 1,
    name: "Noir Oversized Tee",
    description:
      "Heavyweight cotton oversized silhouette designed for a relaxed premium fit. Built with a clean dark aesthetic and everyday comfort.",
    price: 999,
    original_price: 1299,
    discount: 23,
    category: "T-Shirts",
    image_url: null,
    sizes: ["S", "M", "L", "XL"],
    stock: 20,
    material: "100% Premium Cotton",
  },
  {
    id: 2,
    name: "Midnight Shirt",
    description:
      "Relaxed premium shirt for everyday styling. A clean dark silhouette with a comfortable fit and understated Zach detailing.",
    price: 1499,
    original_price: 1999,
    discount: 25,
    category: "Shirts",
    image_url: null,
    sizes: ["M", "L", "XL"],
    stock: 12,
    material: "Premium Cotton Blend",
  },
  {
    id: 3,
    name: "Shadow Cargo",
    description:
      "Utility-inspired relaxed cargo trousers with a modern silhouette. Designed for comfort, movement and everyday streetwear.",
    price: 1799,
    original_price: 2299,
    discount: 22,
    category: "Bottomwear",
    image_url: null,
    sizes: ["30", "32", "34", "36"],
    stock: 8,
    material: "Heavyweight Cotton",
  },
  {
    id: 4,
    name: "Obsidian Hoodie",
    description:
      "Heavyweight hoodie with a clean dark aesthetic. Soft interior, relaxed fit and a premium everyday feel.",
    price: 1999,
    original_price: 2499,
    discount: 20,
    category: "Hoodies",
    image_url: null,
    sizes: ["M", "L", "XL"],
    stock: 15,
    material: "Heavyweight Cotton Fleece",
  },
];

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

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    tone: "error" | "info";
  } | null>(null);

  function showToast(
    message: string,
    tone: "error" | "info" = "info"
  ) {
    setToast({ message, tone });

    window.clearTimeout(
      (showToast as any)._t
    );

    (showToast as any)._t =
      window.setTimeout(() => {
        setToast(null);
      }, 2800);
  }

  // =====================================================
  // LOAD PRODUCT
  // =====================================================

  useEffect(() => {
    async function loadProduct() {
      const id = Number(params.id);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (!error && data) {
        const loadedProduct: Product = {
          ...data,
          price: Number(data.price) || 0,
          stock: Number(data.stock) || 0,
        };

        setProduct(loadedProduct);

        if (
          loadedProduct.sizes &&
          loadedProduct.sizes.length > 0
        ) {
          setSelectedSize(loadedProduct.sizes[0]);
        }
      } else {
        const fallback = fallbackProducts.find(
          (item) => item.id === id
        );

        if (fallback) {
          setProduct(fallback);

          if (
            fallback.sizes &&
            fallback.sizes.length > 0
          ) {
            setSelectedSize(fallback.sizes[0]);
          }
        }
      }

      setLoading(false);
    }

    loadProduct();
  }, [params.id]);

  // =====================================================
  // ADD TO BAG
  // =====================================================

  async function addToCart() {
    if (!product) return;

    if (product.sizes?.length && !selectedSize) {
      showToast("Please select a size.", "error");
      return;
    }

    setAdding(true);

    try {
      const saved = localStorage.getItem("zach-cart");

      let cart: any[] = [];

      if (saved) {
        try {
          const parsed = JSON.parse(saved);

          if (Array.isArray(parsed)) {
            cart = parsed;
          }
        } catch {
          cart = [];
        }
      }

      const productPrice = Number(product.price) || 0;

      const existingIndex = cart.findIndex(
        (item) =>
          Number(item.id) === Number(product.id) &&
          item.selectedSize === selectedSize
      );

      if (existingIndex >= 0) {
        const oldQuantity =
          Number(cart[existingIndex].quantity) || 1;

        cart[existingIndex] = {
          ...cart[existingIndex],
          price: productPrice,
          quantity: oldQuantity + quantity,
        };
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          description: product.description,
          price: productPrice,
          category: product.category,
          image_url: product.image_url,
          sizes: product.sizes,
          stock: product.stock,
          material: product.material,
          discount: product.discount,
          original_price: product.original_price,
          selectedSize: selectedSize,
          quantity: quantity,
        });
      }

      localStorage.setItem(
        "zach-cart",
        JSON.stringify(cart)
      );

      window.dispatchEvent(
        new Event("zach-cart-updated")
      );

      // Cart is guest-friendly — no login required just to add an item.
      // Login is only requested once, at the final "place order" step.
      setTimeout(() => {
        setAdding(false);
        router.push("/cart");
      }, 300);
    } catch (error) {
      console.error("ADD TO CART ERROR:", error);

      setAdding(false);

      showToast("Unable to add product to cart.", "error");
    }
  }

  // =====================================================
  // BUY NOW
  // =====================================================

  async function buyNow() {
    if (!product) return;

    if (product.sizes?.length && !selectedSize) {
      showToast("Please select a size.", "error");
      return;
    }

    try {
      const productPrice = Number(product.price) || 0;

      const item = {
        id: product.id,
        name: product.name,
        description: product.description,
        price: productPrice,
        category: product.category,
        image_url: product.image_url,
        sizes: product.sizes,
        stock: product.stock,
        material: product.material,
        discount: product.discount,
        original_price: product.original_price,
        selectedSize: selectedSize,
        quantity: quantity,
      };

      // IMPORTANT:
      // Product checkout se pehle save hoga.
      // Isliye login ke baad bhi product ka price nahi khoyega.
      localStorage.setItem(
        "zach-buy-now",
        JSON.stringify([item])
      );

      // Login is checked once on the checkout page itself, right before
      // placing the order — not here. Avoids asking twice in one flow.
      router.push("/checkout");
    } catch (error) {
      console.error("BUY NOW ERROR:", error);

      showToast("Unable to continue to checkout.", "error");
    }
  }

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070707] text-white">
        <LuxuryMotionStyles />
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border border-white/10 border-t-[#d8c5a1]" />

          <p className="mt-5 text-[10px] uppercase tracking-[0.35em] text-white/40">
            Loading product
          </p>
        </div>
      </main>
    );
  }

  // =====================================================
  // PRODUCT NOT FOUND
  // =====================================================

  if (!product) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070707] px-6 text-white">
        <LuxuryMotionStyles />
        <div className="text-center">
          <p className="font-serif text-4xl text-white/40">
            Product not found.
          </p>

          <button
            onClick={() => router.push("/")}
            className="mt-7 rounded-full bg-[#e5d4b1] px-7 py-3 text-xs font-bold tracking-widest text-black"
          >
            BACK TO SHOP
          </button>
        </div>
      </main>
    );
  }

  // =====================================================
  // PRICE CALCULATIONS
  // =====================================================

  const currentPrice =
    Number(product.price) || 0;

  const originalPrice =
    Number(product.original_price) > 0
      ? Number(product.original_price)
      : product.discount
      ? Math.round(
          currentPrice /
            (1 - Number(product.discount) / 100)
        )
      : null;

  const discount =
    Number(product.discount) > 0
      ? Number(product.discount)
      : originalPrice &&
        originalPrice > currentPrice
      ? Math.round(
          ((originalPrice - currentPrice) /
            originalPrice) *
            100
        )
      : 0;

  const deliveryCost =
    currentPrice >= 1999 ? 0 : 99;

  // =====================================================
  // PAGE
  // =====================================================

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
            className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/50 transition hover:text-white"
          >
            ← Back
          </button>

          <button
            onClick={() => router.push("/")}
            className="font-serif text-3xl tracking-[0.15em]"
          >
            ZACH
          </button>

          <button
            onClick={() => router.push("/cart")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-lg"
          >
            ♧
          </button>

        </div>
      </header>

      {/* PRODUCT */}

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-16">

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">

          {/* IMAGE */}

          <div className="relative group">

            <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10 bg-[#111] transition duration-500 group-hover:border-[#e5d4b1]/20 group-hover:shadow-[0_30px_60px_-25px_rgba(229,212,177,0.25)]">

              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#292929,#090909_65%)]">

                  <span className="font-serif text-[120px] italic text-white/10">
                    Z
                  </span>

                  <span className="mt-4 text-[9px] tracking-[0.5em] text-white/20">
                    ZACH DARKWEAR
                  </span>

                </div>
              )}

              {discount > 0 && (
                <div className="absolute left-5 top-5 rounded-full bg-[#e5d4b1] px-4 py-2 text-[9px] font-bold tracking-widest text-black">
                  {discount}% OFF
                </div>
              )}

            </div>

          </div>

          {/* DETAILS */}

          <div className="zach-rise flex flex-col justify-center">

            <p className="text-[9px] uppercase tracking-[0.4em] text-[#cdbb98]">
              {product.category}
            </p>

            <h1 className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">
              {product.name}
            </h1>

            {/* PRICE */}

            <div className="mt-7 flex flex-wrap items-center gap-3">

              <span className="text-2xl">
                ₹
                {currentPrice.toLocaleString(
                  "en-IN"
                )}
              </span>

              {originalPrice &&
                originalPrice > currentPrice && (
                  <span className="text-base text-white/25 line-through">
                    ₹
                    {originalPrice.toLocaleString(
                      "en-IN"
                    )}
                  </span>
                )}

              {discount > 0 && (
                <span className="rounded-full bg-[#e5d4b1]/10 px-3 py-1 text-[9px] font-bold tracking-widest text-[#d8c5a1]">
                  SAVE {discount}%
                </span>
              )}

            </div>

            {/* DESCRIPTION */}

            <div className="mt-8 border-y border-white/10 py-7">

              <p className="text-[9px] uppercase tracking-[0.3em] text-white/30">
                Product Details
              </p>

              <p className="mt-4 text-sm leading-7 text-white/50">
                {product.description ||
                  "Premium Zach darkwear essential designed with a modern silhouette and premium finish."}
              </p>

            </div>

            {/* MATERIAL */}

            <div className="grid grid-cols-2 gap-3 py-7">

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">

                <p className="text-[8px] uppercase tracking-widest text-white/25">
                  Material
                </p>

                <p className="mt-2 text-sm text-white/75">
                  {product.material ||
                    "Premium Fabric"}
                </p>

              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">

                <p className="text-[8px] uppercase tracking-widest text-white/25">
                  Availability
                </p>

                <p className="mt-2 text-sm text-white/75">
                  {product.stock > 0
                    ? `${product.stock} available`
                    : "Sold out"}
                </p>

              </div>

            </div>

            {/* SIZE */}

            {product.sizes &&
              product.sizes.length > 0 && (
                <div className="mt-2">

                  <div className="flex items-center justify-between">

                    <p className="text-[9px] uppercase tracking-[0.3em] text-white/40">
                      Select Size
                    </p>

                    <span className="text-[9px] text-white/25">
                      Required
                    </span>

                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-2">

                    {product.sizes.map(
                      (size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() =>
                            setSelectedSize(size)
                          }
                          className={`rounded-xl border py-3 text-xs transition active:scale-95 ${
                            selectedSize === size
                              ? "border-[#e5d4b1] bg-[#e5d4b1] text-black"
                              : "border-white/10 text-white/50 hover:border-white/30 hover:text-white"
                          }`}
                        >
                          {size}
                        </button>
                      )
                    )}

                  </div>

                </div>
              )}

            {/* QUANTITY */}

            <div className="mt-7">

              <p className="text-[9px] uppercase tracking-[0.3em] text-white/40">
                Quantity
              </p>

              <div className="mt-3 flex h-12 w-36 items-center justify-between rounded-xl border border-white/10 transition-colors duration-300 hover:border-white/20">

                <button
                  type="button"
                  onClick={() =>
                    setQuantity(
                      (value) =>
                        Math.max(
                          1,
                          value - 1
                        )
                    )
                  }
                  className="flex h-full w-12 items-center justify-center rounded-l-xl text-lg text-white/50 transition hover:bg-white/5 hover:text-white"
                >
                  −
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity(
                      (value) =>
                        Math.min(
                          Math.max(
                            1,
                            Number(product.stock) || 1
                          ),
                          value + 1
                        )
                    )
                  }
                  className="flex h-full w-12 items-center justify-center rounded-r-xl text-lg text-white/50 transition hover:bg-white/5 hover:text-white"
                >
                  +
                </button>

              </div>

            </div>

            {/* DELIVERY */}

            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.025] p-5">

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-xs text-white/70">
                    🚚 Delivery
                  </p>

                  <p className="mt-1 text-[10px] text-white/30">
                    {deliveryCost === 0
                      ? "Free delivery"
                      : "Standard delivery"}
                  </p>

                </div>

                <span className="text-sm">
                  {deliveryCost === 0
                    ? "FREE"
                    : `₹${deliveryCost}`}
                </span>

              </div>

              <p className="mt-4 border-t border-white/10 pt-4 text-[10px] leading-5 text-white/25">
                Free shipping automatically applies on orders above ₹1,999.
              </p>

            </div>

            {/* ACTIONS */}

            <div className="mt-8 grid gap-3 sm:grid-cols-2">

              <button
                type="button"
                onClick={addToCart}
                disabled={
                  product.stock <= 0 ||
                  adding
                }
                className="rounded-xl border border-white/15 py-4 text-xs font-bold tracking-widest transition active:scale-[0.98] hover:border-white/40 hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                {adding
                  ? "ADDING..."
                  : "ADD TO BAG"}
              </button>

              <button
                type="button"
                onClick={buyNow}
                disabled={product.stock <= 0}
                className="zach-shine rounded-xl bg-[#e5d4b1] py-4 text-xs font-bold tracking-widest text-black transition active:scale-[0.98] hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                BUY NOW
              </button>

            </div>

            {/* TRUST */}

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-7">

              <div className="text-center">
                <p className="text-lg">✓</p>

                <p className="mt-2 text-[8px] uppercase tracking-widest text-white/30">
                  Secure
                </p>
              </div>

              <div className="text-center">
                <p className="text-lg">↻</p>

                <p className="mt-2 text-[8px] uppercase tracking-widest text-white/30">
                  Easy Returns
                </p>
              </div>

              <div className="text-center">
                <p className="text-lg">◆</p>

                <p className="mt-2 text-[8px] uppercase tracking-widest text-white/30">
                  Premium
                </p>
              </div>

            </div>

          </div>

        </div>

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

      {/* TOAST */}

      {toast && (
        <div className="fixed inset-x-0 bottom-6 z-[200] flex justify-center px-5">
          <div
            className={`zach-rise flex items-center gap-3 rounded-full border px-5 py-3 text-xs font-medium tracking-wide shadow-2xl backdrop-blur-xl ${
              toast.tone === "error"
                ? "border-red-300/20 bg-[#1a0f0f]/95 text-red-200"
                : "border-[#cdbb98]/30 bg-[#0b0b0b]/95 text-[#e5d4b1]"
            }`}
          >
            <span className="text-sm">
              {toast.tone === "error" ? "⚠" : "✓"}
            </span>
            {toast.message}
          </div>
        </div>
      )}

    </main>
  );
}
