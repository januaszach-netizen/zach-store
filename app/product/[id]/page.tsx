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
  price: number;
  category: string;
  image_url: string | null;
  sizes: string[] | null;
  stock: number;

  // Optional fields — agar Supabase mein hain to automatically use honge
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

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      const id = Number(params.id);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (!error && data) {
        setProduct(data);

        if (data.sizes?.length) {
          setSelectedSize(data.sizes[0]);
        }
      } else {
        const fallback = fallbackProducts.find((item) => item.id === id);

        if (fallback) {
          setProduct(fallback);

          if (fallback.sizes?.length) {
            setSelectedSize(fallback.sizes[0]);
          }
        }
      }

      setLoading(false);
    }

    loadProduct();
  }, [params.id]);

  function addToCart() {
    if (!product) return;

    if (product.sizes?.length && !selectedSize) {
      alert("Please select a size.");
      return;
    }

    setAdding(true);

    try {
      const saved = localStorage.getItem("zach-cart");

      let cart: any[] = [];

      if (saved) {
        try {
          cart = JSON.parse(saved);
        } catch {
          cart = [];
        }
      }

      // Same product + same size = increase quantity
      const existingIndex = cart.findIndex(
        (item) =>
          item.id === product.id &&
          item.selectedSize === selectedSize
      );

      if (existingIndex >= 0) {
        cart[existingIndex].quantity =
          (cart[existingIndex].quantity || 1) + quantity;
      } else {
        cart.push({
          ...product,
          selectedSize,
          quantity,
        });
      }

      localStorage.setItem("zach-cart", JSON.stringify(cart));

      window.dispatchEvent(new Event("zach-cart-updated"));

      setTimeout(() => {
        setAdding(false);
        router.push("/");
      }, 500);
    } catch {
      setAdding(false);
      alert("Unable to add product to cart.");
    }
  }

  function buyNow() {
    if (!product) return;

    if (product.sizes?.length && !selectedSize) {
      alert("Please select a size.");
      return;
    }

    const item = {
      ...product,
      selectedSize,
      quantity,
    };

    localStorage.setItem("zach-buy-now", JSON.stringify([item]));

    router.push("/checkout");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070707] text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border border-white/10 border-t-[#d8c5a1]" />
          <p className="mt-5 text-[10px] uppercase tracking-[0.35em] text-white/40">
            Loading product
          </p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070707] px-6 text-white">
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

  const originalPrice =
    product.original_price ||
    (product.discount
      ? Math.round(product.price / (1 - product.discount / 100))
      : null);

  const discount =
    product.discount ||
    (originalPrice
      ? Math.round(
          ((originalPrice - product.price) / originalPrice) * 100
        )
      : 0);

  const deliveryCost = product.price >= 1999 ? 0 : 99;

  return (
    <main className="min-h-screen bg-[#070707] text-white">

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
            onClick={() => router.push("/")}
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

          <div className="relative">

            <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-[2rem] bg-[#111]">

              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="h-full w-full object-cover"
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

          <div className="flex flex-col justify-center">

            <p className="text-[9px] uppercase tracking-[0.4em] text-[#cdbb98]">
              {product.category}
            </p>

            <h1 className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">
              {product.name}
            </h1>

            {/* PRICE */}

            <div className="mt-7 flex flex-wrap items-center gap-3">

              <span className="text-2xl">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </span>

              {originalPrice && originalPrice > product.price && (
                <span className="text-base text-white/25 line-through">
                  ₹{Number(originalPrice).toLocaleString("en-IN")}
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
                  {product.material || "Premium Fabric"}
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

            {product.sizes && product.sizes.length > 0 && (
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

                  {product.sizes.map((size) => (

                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl border py-3 text-xs transition ${
                        selectedSize === size
                          ? "border-[#e5d4b1] bg-[#e5d4b1] text-black"
                          : "border-white/10 text-white/50 hover:border-white/30 hover:text-white"
                      }`}
                    >
                      {size}
                    </button>

                  ))}

                </div>

              </div>
            )}

            {/* QUANTITY */}

            <div className="mt-7">

              <p className="text-[9px] uppercase tracking-[0.3em] text-white/40">
                Quantity
              </p>

              <div className="mt-3 flex h-12 w-36 items-center justify-between rounded-xl border border-white/10">

                <button
                  onClick={() =>
                    setQuantity((value) => Math.max(1, value - 1))
                  }
                  className="flex h-full w-12 items-center justify-center text-lg text-white/50 hover:text-white"
                >
                  −
                </button>

                <span>{quantity}</span>

                <button
                  onClick={() =>
                    setQuantity((value) =>
                      Math.min(product.stock, value + 1)
                    )
                  }
                  className="flex h-full w-12 items-center justify-center text-lg text-white/50 hover:text-white"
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
                onClick={addToCart}
                disabled={product.stock <= 0 || adding}
                className="rounded-xl border border-white/15 py-4 text-xs font-bold tracking-widest transition hover:border-white/40 hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                {adding ? "ADDING..." : "ADD TO BAG"}
              </button>

              <button
                onClick={buyNow}
                disabled={product.stock <= 0}
                className="rounded-xl bg-[#e5d4b1] py-4 text-xs font-bold tracking-widest text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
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

    </main>
  );
}