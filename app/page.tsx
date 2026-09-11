"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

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

  material?: string | null;
  original_price?: number | null;
  discount?: number | null;
  delivery_cost?: number | null;
};

type CartItem = {
  product: Product;
  quantity: number;
  size: string;
};

const fallbackProducts: Product[] = [
  {
    id: 1,
    name: "Noir Oversized Tee",
    description:
      "Heavyweight cotton oversized silhouette with a relaxed streetwear fit and a clean dark aesthetic.",
    price: 999,
    original_price: 1299,
    discount: 23,
    material: "Heavyweight Cotton",
    category: "T-Shirts",
    image_url: null,
    sizes: ["S", "M", "L", "XL"],
    stock: 20,
    delivery_cost: 99,
  },
  {
    id: 2,
    name: "Midnight Shirt",
    description:
      "Relaxed premium shirt designed for everyday styling. Clean lines, comfortable construction and a dark American-inspired character.",
    price: 1499,
    original_price: 1999,
    discount: 25,
    material: "Premium Cotton Blend",
    category: "Shirts",
    image_url: null,
    sizes: ["M", "L", "XL"],
    stock: 12,
    delivery_cost: 99,
  },
  {
    id: 3,
    name: "Shadow Cargo",
    description:
      "Utility-inspired relaxed cargo trousers with functional pockets and a strong everyday silhouette.",
    price: 1799,
    original_price: 2299,
    discount: 22,
    material: "Cotton Twill",
    category: "Bottomwear",
    image_url: null,
    sizes: ["30", "32", "34", "36"],
    stock: 8,
    delivery_cost: 99,
  },
  {
    id: 4,
    name: "Obsidian Hoodie",
    description:
      "Heavyweight hoodie with a clean dark aesthetic, relaxed construction and everyday comfort.",
    price: 1999,
    original_price: 2499,
    discount: 20,
    material: "Heavyweight Fleece",
    category: "Hoodies",
    image_url: null,
    sizes: ["M", "L", "XL"],
    stock: 15,
    delivery_cost: 99,
  },
];

const categories = [
  "All",
  "T-Shirts",
  "Shirts",
  "Hoodies",
  "Bottomwear",
  "Jeans",
  "Jackets",
  "Accessories",
];

const FREE_SHIPPING_THRESHOLD = 1999;
const DEFAULT_DELIVERY_COST = 99;

function LuxuryMotionStyles() {
  return (
    <style jsx global>{`
      @keyframes zach-marquee {
        from {
          transform: translateX(0);
        }
        to {
          transform: translateX(-50%);
        }
      }
      .zach-marquee-track {
        animation: zach-marquee 34s linear infinite;
      }
      .zach-marquee-track:hover {
        animation-play-state: paused;
      }

      @keyframes zach-float {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-14px);
        }
      }
      .zach-float {
        animation: zach-float 7s ease-in-out infinite;
      }
      .zach-float-delay {
        animation: zach-float 7s ease-in-out infinite;
        animation-delay: 1.4s;
      }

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

      .zach-drawer-panel {
        transform: translateX(100%);
        transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      .zach-drawer-panel.zach-drawer-open {
        transform: translateX(0);
      }
      .zach-drawer-backdrop {
        opacity: 0;
        transition: opacity 320ms ease;
      }
      .zach-drawer-backdrop.zach-drawer-open {
        opacity: 1;
      }

      @media (prefers-reduced-motion: reduce) {
        .zach-marquee-track,
        .zach-float,
        .zach-float-delay,
        .zach-rise,
        .zach-shine::after {
          animation: none !important;
        }
        .zach-drawer-panel,
        .zach-drawer-backdrop {
          transition: none !important;
        }
      }

      @keyframes zach-progress-pulse {
        0%,
        100% {
          opacity: 0.85;
        }
        50% {
          opacity: 1;
        }
      }
      .zach-progress-bar {
        background: linear-gradient(
          90deg,
          #8a7550,
          #e5d4b1,
          #8a7550
        );
        animation: zach-progress-pulse 2.4s ease-in-out infinite;
      }

      .zach-reveal {
        opacity: 0;
        transform: translateY(28px);
        transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1),
          transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .zach-reveal-visible {
        opacity: 1;
        transform: translateY(0);
      }

      .zach-card-reveal {
        opacity: 0;
        transform: translateY(36px) scale(0.98);
        transition: opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1),
          transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .zach-card-visible {
        opacity: 1;
        transform: translateY(0) scale(1);
      }

      .zach-spotlight {
        --x: 50%;
        --y: 50%;
      }
      .zach-spotlight::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 1;
        opacity: 0;
        background: radial-gradient(
          260px circle at var(--x) var(--y),
          rgba(229, 212, 177, 0.16),
          transparent 70%
        );
        transition: opacity 0.4s ease;
        pointer-events: none;
      }
      .group:hover .zach-spotlight::before {
        opacity: 1;
      }

      .zach-magnetic {
        transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        will-change: transform;
      }

      /* PREMIUM ZACH MOTION LAYER */
      html {
        scroll-behavior: smooth;
      }
      body {
        overflow-x: hidden;
      }

      @keyframes zach-ambient-drift {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
        50% { transform: translate3d(18px, -12px, 0) scale(1.06); }
      }
      @keyframes zach-pulse-ring {
        0%, 100% { transform: scale(1); opacity: .25; }
        50% { transform: scale(1.08); opacity: .55; }
      }
      @keyframes zach-text-glow {
        0%, 100% { text-shadow: 0 0 0 rgba(229,212,177,0); }
        50% { text-shadow: 0 0 28px rgba(229,212,177,.12); }
      }

      .zach-ambient {
        animation: zach-ambient-drift 9s ease-in-out infinite;
        will-change: transform;
      }
      .zach-pulse-ring {
        animation: zach-pulse-ring 4s ease-in-out infinite;
      }
      .zach-hero-title {
        animation: zach-text-glow 5s ease-in-out infinite;
      }

      .zach-product-card {
        transform-style: preserve-3d;
        will-change: transform;
      }
      .zach-product-media {
        isolation: isolate;
        transform-style: preserve-3d;
        box-shadow: inset 0 0 0 1px rgba(255,255,255,.025);
      }
      .zach-product-media::after {
        content: "";
        position: absolute;
        inset: -30%;
        z-index: 2;
        pointer-events: none;
        background: linear-gradient(115deg, transparent 35%, rgba(255,255,255,.13) 50%, transparent 65%);
        transform: translateX(-65%) rotate(8deg);
        transition: transform .9s cubic-bezier(.16,1,.3,1);
      }
      .zach-product-card:hover .zach-product-media::after {
        transform: translateX(65%) rotate(8deg);
      }
      .zach-product-image {
        transform: scale(1.001) translateZ(0);
        filter: saturate(.92) contrast(1.02);
        transition: transform 900ms cubic-bezier(.16,1,.3,1), filter 700ms ease;
        will-change: transform;
      }
      .zach-product-card:hover .zach-product-image {
        transform: scale(1.09) translate3d(0,-5px,0);
        filter: saturate(1.05) contrast(1.05);
      }
      .zach-float-action {
        transition: transform .35s cubic-bezier(.16,1,.3,1), background-color .3s ease, border-color .3s ease;
      }
      .zach-product-card:hover .zach-float-action {
        transform: translateY(-2px) scale(1.05);
      }
      .zach-magnetic-btn {
        transition: transform .3s cubic-bezier(.16,1,.3,1), box-shadow .35s ease, background-color .3s ease;
      }
      .zach-magnetic-btn:hover {
        box-shadow: 0 14px 34px -18px rgba(229,212,177,.65);
      }
      .zach-section-heading {
        text-wrap: balance;
      }
      .zach-glass {
        background: linear-gradient(135deg, rgba(255,255,255,.055), rgba(255,255,255,.012));
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
      }

      @media (prefers-reduced-motion: reduce) {
        .zach-reveal,
        .zach-card-reveal {
          opacity: 1 !important;
          transform: none !important;
          transition: none !important;
        }
        .zach-spotlight::before {
          display: none;
        }
        .zach-magnetic {
          transition: none !important;
        }
        .zach-progress-bar {
          animation: none !important;
        }
        .zach-ambient,
        .zach-pulse-ring,
        .zach-hero-title {
          animation: none !important;
        }
        .zach-product-card,
        .zach-product-image,
        .zach-product-media::after,
        .zach-float-action,
        .zach-magnetic-btn {
          transition: none !important;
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

// Reveals an element with a fade+rise the first time it scrolls into view.
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

// Subtle magnetic pull toward the cursor for premium CTA buttons.
function handleMagneticMove(
  e: React.MouseEvent<HTMLElement>
) {
  const target = e.currentTarget;
  const rect = target.getBoundingClientRect();

  const x = e.clientX - (rect.left + rect.width / 2);
  const y = e.clientY - (rect.top + rect.height / 2);

  target.style.transform = `translate(${x * 0.18}px, ${
    y * 0.35
  }px)`;
}

function resetMagnetic(
  e: React.MouseEvent<HTMLElement>
) {
  e.currentTarget.style.transform = "translate(0, 0)";
}

const heroContainerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" as const },
  },
};

export default function HomePage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);

  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Product detail
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Scroll progress bar
  const [scrollProgress, setScrollProgress] = useState(0);

  // Scroll-reveal targets (declared unconditionally so hook order
  // stays stable across the product-detail / homepage branches)
  const shopReveal = useReveal<HTMLDivElement>();
  const editorialReveal = useReveal<HTMLDivElement>();
  const newsletterReveal = useReveal<HTMLDivElement>();

  useEffect(() => {
    function handleScroll() {
      const scrollTop =
        document.documentElement.scrollTop ||
        document.body.scrollTop;

      const scrollHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

      setScrollProgress(
        scrollHeight > 0
          ? (scrollTop / scrollHeight) * 100
          : 0
      );
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener(
        "scroll",
        handleScroll
      );
  }, []);

  // ======================================================
  // LOAD DATA
  // ======================================================

  useEffect(() => {
    const savedCart = localStorage.getItem("zach-cart");
    const savedWishlist = localStorage.getItem("zach-wishlist");

    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);

        if (
          Array.isArray(parsed) &&
          (parsed.length === 0 ||
            parsed[0]?.product !== undefined)
        ) {
          setCart(parsed);
        } else {
          const converted: CartItem[] = Array.isArray(parsed)
            ? parsed.map((product: Product) => ({
                product,
                quantity: 1,
                size: product.sizes?.[0] || "",
              }))
            : [];

          setCart(converted);
        }
      } catch {
        setCart([]);
      }
    }

    if (savedWishlist) {
      try {
        const parsedWishlist = JSON.parse(savedWishlist);

        if (Array.isArray(parsedWishlist)) {
          setWishlist(parsedWishlist);
        } else {
          setWishlist([]);
        }
      } catch {
        setWishlist([]);
      }
    }

    async function loadProducts() {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          setProducts(data as Product[]);
        } else {
          setProducts(fallbackProducts);
        }
      } catch {
        setProducts(fallbackProducts);
      }

      setLoading(false);
    }

    loadProducts();
  }, []);

  // ======================================================
  // SAVE CART
  // ======================================================

  useEffect(() => {
    localStorage.setItem("zach-cart", JSON.stringify(cart));
  }, [cart]);

  // ======================================================
  // SAVE WISHLIST
  // ======================================================

  useEffect(() => {
    localStorage.setItem(
      "zach-wishlist",
      JSON.stringify(wishlist)
    );
  }, [wishlist]);

  // ======================================================
  // HELPERS
  // ======================================================

  function getOriginalPrice(product: Product) {
    if (
      product.original_price &&
      Number(product.original_price) > Number(product.price)
    ) {
      return Number(product.original_price);
    }

    if (
      product.discount &&
      Number(product.discount) > 0
    ) {
      return Math.round(
        Number(product.price) /
          (1 - Number(product.discount) / 100)
      );
    }

    return null;
  }

  function getDiscount(product: Product) {
    const original = getOriginalPrice(product);

    if (
      original &&
      original > Number(product.price)
    ) {
      return Math.round(
        ((original - Number(product.price)) / original) * 100
      );
    }

    return Number(product.discount || 0);
  }

  function getDeliveryCost(subtotalAmount: number) {
    if (
      subtotalAmount >=
      FREE_SHIPPING_THRESHOLD
    ) {
      return 0;
    }

    return DEFAULT_DELIVERY_COST;
  }

  // ======================================================
  // ADD TO CART
  // ======================================================

  function addToCart(
    product: Product,
    qty = 1,
    size = ""
  ) {
    if (product.stock <= 0) {
      return;
    }

    const chosenSize =
      size || product.sizes?.[0] || "";

    const safeQty = Math.min(
      Math.max(1, qty),
      product.stock
    );

    setCart((current) => {
      const existingIndex = current.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.size === chosenSize
      );

      if (existingIndex !== -1) {
        const updated = [...current];

        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(
            updated[existingIndex].quantity +
              safeQty,
            product.stock
          ),
        };

        return updated;
      }

      return [
        ...current,
        {
          product,
          quantity: safeQty,
          size: chosenSize,
        },
      ];
    });

    setSelectedProduct(null);
    setSelectedSize("");
    setQuantity(1);
    setCartOpen(true);
  }

  // ======================================================
  // UPDATE CART QUANTITY
  // ======================================================

  function updateCartQuantity(
    index: number,
    change: number
  ) {
    setCart((current) => {
      const updated = [...current];
      const item = updated[index];

      if (!item) {
        return current;
      }

      const newQuantity =
        item.quantity + change;

      if (newQuantity <= 0) {
        return current.filter(
          (_, i) => i !== index
        );
      }

      if (
        newQuantity >
        item.product.stock
      ) {
        return current;
      }

      updated[index] = {
        ...item,
        quantity: newQuantity,
      };

      return updated;
    });
  }

  // ======================================================
  // REMOVE CART
  // ======================================================

  function removeFromCart(index: number) {
    setCart((current) =>
      current.filter(
        (_, i) => i !== index
      )
    );
  }

  // ======================================================
  // WISHLIST
  // ======================================================

  function toggleWishlist(id: number) {
    setWishlist((current) =>
      current.includes(id)
        ? current.filter(
            (item) => item !== id
          )
        : [...current, id]
    );
  }

  // ======================================================
  // OPEN PRODUCT
  // ======================================================

  function openProduct(product: Product) {
    router.push(`/product/${product.id}`);
  }

  // ======================================================
  // FILTER
  // ======================================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === "All" ||
        product.category === category;

      const searchText =
        search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        product.name
          .toLowerCase()
          .includes(searchText) ||
        product.category
          .toLowerCase()
          .includes(searchText);

      return (
        matchesCategory &&
        matchesSearch
      );
    });
  }, [
    products,
    category,
    search,
  ]);

  // ======================================================
  // CART CALCULATIONS
  // ======================================================

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.product.price) *
        item.quantity,
    0
  );

  const deliveryCost =
    getDeliveryCost(subtotal);

  const cartTotal =
    subtotal + deliveryCost;

  const totalCartItems = cart.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  // ======================================================
  // PRODUCT DETAIL MODE
  // ======================================================

  if (selectedProduct) {
    const product = selectedProduct;

    const originalPrice =
      getOriginalPrice(product);

    const discount =
      getDiscount(product);

    const productDelivery =
      Number(
        product.delivery_cost ??
          DEFAULT_DELIVERY_COST
      );

    const productFreeDelivery =
      Number(product.price) >=
      FREE_SHIPPING_THRESHOLD;

    return (
      <main className="min-h-screen bg-[#070707] text-white">
        <LuxuryMotionStyles />

        {/* SCROLL PROGRESS */}

        <div
          className="zach-progress-bar fixed left-0 top-0 z-[200] h-[2px]"
          style={{ width: `${scrollProgress}%` }}
        />

        {/* TOP */}

        <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070707]/90 backdrop-blur-xl">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">

            <button
              onClick={() => {
                setSelectedProduct(null);
                setSelectedSize("");
                setQuantity(1);
              }}
              className="rounded-full border border-white/10 px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-white/60 transition hover:border-white/30 hover:text-white"
            >
              ← Back
            </button>

            <div className="text-center">
              <p className="text-[7px] tracking-[0.5em] text-[#cdbb98]">
                ZACH
              </p>

              <h1 className="font-serif text-2xl tracking-[0.15em]">
                PRODUCT
              </h1>
            </div>

            <button
              onClick={() =>
                setCartOpen(true)
              }
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-lg hover:bg-white hover:text-black"
            >
              ♧

              {totalCartItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e5d4b1] px-1 text-[8px] font-bold text-black">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* PRODUCT DETAIL */}

        <section className="mx-auto max-w-7xl px-5 py-10 sm:py-14 lg:px-8 lg:py-20">

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">

            {/* IMAGE */}

            <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#111]">

              <div className="aspect-[4/5]">

                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#292929,#090909_65%)]">

                    <span className="font-serif text-[130px] italic text-white/10">
                      Z
                    </span>

                    <span className="mt-4 text-[9px] tracking-[0.5em] text-white/20">
                      ZACH DARKWEAR
                    </span>

                  </div>
                )}

              </div>

            </div>

            {/* DETAILS */}

            <div className="flex flex-col justify-center">

              <div className="flex items-center justify-between">

                <p className="text-[9px] uppercase tracking-[0.4em] text-[#cdbb98]">
                  {product.category}
                </p>

                <button
                  onClick={() =>
                    toggleWishlist(product.id)
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-xl transition hover:bg-white hover:text-black"
                >
                  {wishlist.includes(product.id)
                    ? "♥"
                    : "♡"}
                </button>

              </div>

              <h1 className="mt-5 font-serif text-5xl leading-[0.95] sm:text-6xl">
                {product.name}
              </h1>

              {/* PRICE */}

              <div className="mt-7 flex flex-wrap items-center gap-3">

                <span className="text-2xl font-medium">
                  ₹
                  {Number(
                    product.price
                  ).toLocaleString("en-IN")}
                </span>

                {originalPrice && (
                  <span className="text-lg text-white/30 line-through">
                    ₹
                    {originalPrice.toLocaleString(
                      "en-IN"
                    )}
                  </span>
                )}

                {discount > 0 && (
                  <span className="rounded-full bg-[#e5d4b1] px-3 py-1.5 text-[9px] font-bold tracking-widest text-black">
                    {discount}% OFF
                  </span>
                )}

              </div>

              {/* SAVING */}

              {originalPrice &&
                originalPrice >
                  Number(product.price) && (
                  <p className="mt-3 text-xs text-[#cdbb98]">
                    You save ₹
                    {(
                      originalPrice -
                      Number(product.price)
                    ).toLocaleString(
                      "en-IN"
                    )}
                  </p>
                )}

              {/* DESCRIPTION */}

              <div className="mt-9 border-t border-white/10 pt-7">

                <p className="text-[9px] uppercase tracking-[0.3em] text-white/35">
                  Description
                </p>

                <p className="mt-4 max-w-xl text-sm leading-7 text-white/50">
                  {product.description ||
                    "Premium Zach darkwear essential designed with a strong silhouette, quality construction and everyday comfort."}
                </p>

              </div>

              {/* MATERIAL */}

              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">

                <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">

                  <p className="text-[8px] uppercase tracking-widest text-white/30">
                    Material
                  </p>

                  <p className="mt-2 text-sm text-white/70">
                    {product.material ||
                      "Premium Fabric"}
                  </p>

                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">

                  <p className="text-[8px] uppercase tracking-widest text-white/30">
                    Fit
                  </p>

                  <p className="mt-2 text-sm text-white/70">
                    Relaxed
                  </p>

                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">

                  <p className="text-[8px] uppercase tracking-widest text-white/30">
                    Stock
                  </p>

                  <p className="mt-2 text-sm text-white/70">
                    {product.stock > 0
                      ? `${product.stock} available`
                      : "Sold out"}
                  </p>

                </div>

              </div>

              {/* SIZE */}

              {(product.sizes || []).length > 0 && (
                <div className="mt-8">

                  <div className="flex items-center justify-between">

                    <p className="text-[9px] uppercase tracking-[0.3em] text-white/40">
                      Select Size
                    </p>

                    <span className="text-[9px] text-white/25">
                      Required
                    </span>

                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">

                    {(product.sizes || []).map(
                      (size) => (
                        <button
                          key={size}
                          onClick={() =>
                            setSelectedSize(size)
                          }
                          className={`min-w-14 rounded-xl border px-5 py-3 text-xs transition ${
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

              <div className="mt-8">

                <p className="text-[9px] uppercase tracking-[0.3em] text-white/40">
                  Quantity
                </p>

                <div className="mt-3 flex h-12 w-fit items-center overflow-hidden rounded-xl border border-white/10">

                  <button
                    onClick={() =>
                      setQuantity(
                        Math.max(
                          1,
                          quantity - 1
                        )
                      )
                    }
                    className="h-full w-12 text-lg text-white/50 hover:bg-white/10 hover:text-white"
                  >
                    −
                  </button>

                  <span className="flex h-full w-14 items-center justify-center border-x border-white/10 text-sm">
                    {quantity}
                  </span>

                  <button
                    onClick={() =>
                      setQuantity(
                        Math.min(
                          product.stock,
                          quantity + 1
                        )
                      )
                    }
                    disabled={
                      quantity >= product.stock
                    }
                    className="h-full w-12 text-lg text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-20"
                  >
                    +
                  </button>

                </div>

              </div>

              {/* DELIVERY */}

              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.025] p-5">

                <div className="flex items-center justify-between">

                  <div>

                    <p className="text-[9px] uppercase tracking-[0.25em] text-white/35">
                      Delivery
                    </p>

                    <p className="mt-2 text-sm text-white/70">
                      {productFreeDelivery
                        ? "FREE DELIVERY"
                        : `₹${productDelivery.toLocaleString(
                            "en-IN"
                          )} delivery`}
                    </p>

                  </div>

                  <span className="text-xl">
                    🚚
                  </span>

                </div>

                {!productFreeDelivery && (
                  <p className="mt-3 text-[10px] leading-5 text-white/25">
                    Free delivery on orders above ₹1,999.
                  </p>
                )}

              </div>

              {/* ADD */}

              <button
                onClick={() =>
                  addToCart(
                    product,
                    quantity,
                    selectedSize
                  )
                }
                disabled={
                  product.stock <= 0 ||
                  ((product.sizes || []).length > 0 &&
                    !selectedSize)
                }
                className="zach-shine mt-6 w-full rounded-2xl bg-[#e5d4b1] py-5 text-xs font-bold tracking-[0.25em] text-black transition hover:bg-white disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/30"
              >
                {product.stock <= 0
                  ? "OUT OF STOCK"
                  : "ADD TO BAG"}
              </button>

              {/* PRODUCT NOTES */}

              <div className="mt-7 grid grid-cols-3 gap-2">

                <div className="text-center">

                  <p className="text-lg">
                    ✓
                  </p>

                  <p className="mt-2 text-[8px] uppercase tracking-widest text-white/25">
                    Quality
                  </p>

                </div>

                <div className="text-center">

                  <p className="text-lg">
                    ◇
                  </p>

                  <p className="mt-2 text-[8px] uppercase tracking-widest text-white/25">
                    Secure
                  </p>

                </div>

                <div className="text-center">

                  <p className="text-lg">
                    ↻
                  </p>

                  <p className="mt-2 text-[8px] uppercase tracking-widest text-white/25">
                    Easy Returns
                  </p>

                </div>

              </div>

            </div>
          </div>
        </section>

        {/* CART */}

        <CartDrawer
          cart={cart}
          cartOpen={cartOpen}
          setCartOpen={setCartOpen}
          updateCartQuantity={
            updateCartQuantity
          }
          removeFromCart={
            removeFromCart
          }
          subtotal={subtotal}
          deliveryCost={deliveryCost}
          cartTotal={cartTotal}
        />

      </main>
    );
  }

  // ======================================================
  // MAIN HOME PAGE
  // ======================================================

  return (
    <main className="min-h-screen bg-[#070707] text-white selection:bg-[#d8c5a1] selection:text-black">
      <LuxuryMotionStyles />

      {/* SCROLL PROGRESS */}

      <div
        className="zach-progress-bar fixed left-0 top-0 z-[200] h-[2px]"
        style={{ width: `${scrollProgress}%` }}
      />

     {/* INSTAGRAM FEATURE BAR */}

<a
  href="https://www.instagram.com/zachdarkwear/"
  target="_blank"
  rel="noreferrer"
  className="group relative block overflow-hidden border-b border-white/10 bg-[#0a0a0a]"
>
  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(205,187,152,0.12),transparent_55%)] opacity-70 transition duration-500 group-hover:opacity-100" />

  <div className="relative mx-auto flex max-w-7xl items-center justify-center gap-4 px-5 py-4 text-center">

    {/* INSTAGRAM ICON */}

   <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#cdbb98]/40 bg-white/[0.03] transition duration-300 group-hover:border-[#e5d4b1] group-hover:bg-[#e5d4b1]">
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5 text-[#cdbb98] transition duration-300 group-hover:text-black"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
  </svg>
</div>

    {/* TEXT */}

    <div className="text-left">

      <p className="text-[8px] font-medium uppercase tracking-[0.35em] text-[#cdbb98]">
        FOLLOW ZACH
      </p>

      <p className="mt-1 font-serif text-lg tracking-wide text-white sm:text-xl">
        @zachdarkwear
      </p>

    </div>

    {/* ARROW */}

    <span className="ml-2 text-lg text-white/30 transition duration-300 group-hover:translate-x-1 group-hover:text-[#e5d4b1]">
      →
    </span>

  </div>
</a>

{/* ANNOUNCEMENT */}

<div className="border-b border-white/10 bg-[#0b0b0b] px-4 py-2 text-center text-[9px] tracking-[0.3em] text-white/45">
  FREE SHIPPING ON ORDERS ABOVE ₹1,999
</div>

      {/* NAVBAR */}

      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070707]/90 backdrop-blur-xl">

        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">

          {/* MOBILE MENU */}

          <button
            onClick={() =>
              setMenuOpen(!menuOpen)
            }
            className="mr-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 lg:hidden"
            aria-label="Open menu"
          >
            <span className="text-lg">
              {menuOpen ? "×" : "☰"}
            </span>
          </button>

          {/* LOGO */}

          <a
            href="/"
            className="group flex items-center gap-3"
          >

            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#cdbb98]/40 bg-[#0d0d0d]">

              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20">

                <span className="font-serif text-sm italic text-[#d8c5a1]">
                  Z
                </span>

              </div>

            </div>

            <div>

              <p className="text-[7px] tracking-[0.5em] text-[#cdbb98]">
                EST. 2026
              </p>

              <h1 className="font-serif text-2xl tracking-[0.12em] transition group-hover:text-[#d8c5a1] sm:text-3xl">
                ZACH
              </h1>

            </div>

          </a>

          {/* DESKTOP NAV */}

          <nav className="ml-10 hidden items-center gap-8 lg:flex">

            {[
              "New In",
              "Men",
              "Women",
              "Clothing",
              "Accessories",
            ].map((item) => (
              <a
                key={item}
                href="#shop"
                className="text-[10px] uppercase tracking-[0.2em] text-white/55 transition hover:text-white"
              >
                {item}
              </a>
            ))}

          </nav>

          {/* ACTIONS */}

          <div className="ml-auto flex items-center gap-2">

            {/* SEARCH */}

            <div className="hidden items-center rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 md:flex">

              <span className="mr-2 text-white/30">
                ⌕
              </span>

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search"
                className="w-28 bg-transparent text-xs outline-none placeholder:text-white/30"
              />

            </div>

            {/* ACCOUNT */}

            <a
              href="/auth"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-lg transition hover:border-white/30 hover:bg-white/5"
              title="Account"
            >
              ♙
            </a>

            {/* WISHLIST */}

            <button
              onClick={() =>
                document
                  .getElementById("wishlist")
                  ?.scrollIntoView({
                    behavior: "smooth",
                  })
              }
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-lg transition hover:border-white/30 hover:bg-white/5"
              title="Wishlist"
            >
              ♡

              {wishlist.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e5d4b1] px-1 text-[8px] font-bold text-black">
                  {wishlist.length}
                </span>
              )}

            </button>

            {/* CART */}

            <button
              onClick={() =>
                setCartOpen(true)
              }
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-lg transition hover:border-white/30 hover:bg-white/5"
              title="Shopping bag"
            >
              ♧

              {totalCartItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e5d4b1] px-1 text-[8px] font-bold text-black">
                  {totalCartItems}
                </span>
              )}

            </button>

          </div>

        </div>

        {/* MOBILE MENU */}

        {menuOpen && (
          <div className="border-t border-white/10 bg-[#090909] px-5 py-6 lg:hidden">

            <div className="mb-5 flex items-center rounded-full border border-white/10 px-4 py-3">

              <span className="mr-2 text-white/30">
                ⌕
              </span>

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search products..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
              />

            </div>

            <div className="grid grid-cols-2 gap-3">

              {[
                "New In",
                "Men",
                "Women",
                "Clothing",
                "Accessories",
              ].map((item) => (
                <a
                  key={item}
                  href="#shop"
                  onClick={() =>
                    setMenuOpen(false)
                  }
                  className="rounded-xl border border-white/10 px-4 py-3 text-xs uppercase tracking-widest text-white/60"
                >
                  {item}
                </a>
              ))}

            </div>

          </div>
        )}

      </header>

      {/* HERO */}

      <section className="relative overflow-hidden">

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(160,140,100,0.15),transparent_32%),radial-gradient(circle_at_10%_80%,rgba(255,255,255,0.04),transparent_25%)]" />

        <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-center px-5 py-20 lg:grid-cols-2 lg:px-8">

          <motion.div
            className="max-w-2xl"
            variants={heroContainerVariants}
            initial="hidden"
            animate="show"
          >

            <motion.p
              variants={heroItemVariants}
              className="mb-6 text-[9px] tracking-[0.55em] text-[#cdbb98]"
            >
              AMERICAN / GOTHIC / ATTITUDE
            </motion.p>

            <motion.h2
              variants={heroItemVariants}
              className="zach-hero-title font-serif text-6xl leading-[0.88] tracking-tight sm:text-8xl"
            >

              MADE
              <br />

              <span className="italic text-white/40">
                FOR
              </span>

              <br />

              OUTSIDERS.

            </motion.h2>

            <motion.p
              variants={heroItemVariants}
              className="mt-8 max-w-lg text-sm leading-7 text-white/45"
            >
              Zach is a dark American-inspired clothing label built for
              people who don't follow the crowd. Heavy textures. Sharp
              silhouettes. Quiet confidence.
            </motion.p>

            <motion.div
              variants={heroItemVariants}
              className="mt-9 flex flex-wrap gap-3"
            >

              <motion.a
                href="#shop"
                onMouseMove={handleMagneticMove}
                onMouseLeave={resetMagnetic}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="zach-shine zach-magnetic rounded-full bg-[#e5d4b1] px-7 py-3.5 text-xs font-bold tracking-widest text-black transition hover:bg-white"
              >
                SHOP THE COLLECTION
              </motion.a>

              <motion.a
                href="#new"
                onMouseMove={handleMagneticMove}
                onMouseLeave={resetMagnetic}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="zach-magnetic rounded-full border border-white/15 px-7 py-3.5 text-xs font-bold tracking-widest text-white transition hover:bg-white hover:text-black"
              >
                NEW ARRIVALS
              </motion.a>

            </motion.div>

          </motion.div>

          {/* HERO ART */}

          <div className="zach-ambient relative mt-14 hidden h-[520px] lg:mt-0 lg:block">

            <div className="zach-float absolute right-10 top-8">
              <div className="h-[430px] w-[340px] rotate-6 rounded-[190px_190px_25px_25px] border border-white/10 bg-gradient-to-b from-[#252525] via-[#101010] to-[#050505] shadow-2xl" />
            </div>

            <div className="zach-float-delay absolute right-20 top-16">
              <div className="h-[430px] w-[340px] -rotate-7 rounded-[190px_190px_25px_25px] border border-white/10 bg-gradient-to-b from-[#181818] via-[#0b0b0b] to-black" />
            </div>

            <div className="absolute left-12 top-28">

              <div className="zach-pulse-ring flex h-28 w-28 items-center justify-center rounded-full border border-[#cdbb98]/20">

                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/10">

                  <span className="font-serif text-5xl italic text-[#cdbb98]/50">
                    Z
                  </span>

                </div>

              </div>

            </div>

            <div className="absolute bottom-10 right-5 max-w-[230px] text-right">

              <p className="text-[8px] tracking-[0.45em] text-[#cdbb98]">
                ZACH / 001
              </p>

              <p className="mt-3 font-serif text-3xl italic text-white/65">
                Born dark.
                <br />
                Built different.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* MARQUEE */}

      <div className="overflow-hidden border-y border-white/10 bg-[#0c0c0c]">

        <div className="zach-marquee-track flex w-max gap-10 py-4 text-[9px] tracking-[0.35em] text-white/35">

          {Array.from({
            length: 16,
          }).map((_, index) => (
            <span key={index} className="shrink-0">
              ZACH ✦ AMERICAN DARKWEAR ✦ EST. 2026
            </span>
          ))}

        </div>

      </div>

      {/* SHOP */}

      <section
        id="shop"
        className="mx-auto max-w-7xl px-5 py-20 lg:px-8"
      >

        <div
          ref={shopReveal.ref}
          className={`zach-reveal flex flex-col justify-between gap-8 md:flex-row md:items-end ${
            shopReveal.visible
              ? "zach-reveal-visible"
              : ""
          }`}
        >

          <div>

            <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
              ZACH COLLECTION
            </p>

            <h2 className="mt-3 font-serif text-5xl">
              Shop the edit.
            </h2>

          </div>

          {/* FILTERS */}

          <div className="flex max-w-full gap-2 overflow-x-auto pb-2">

            {categories.map((item) => (

              <button
                key={item}
                onClick={() =>
                  setCategory(item)
                }
                className={`whitespace-nowrap rounded-full border px-4 py-2 text-[10px] uppercase tracking-widest transition active:scale-95 ${
                  category === item
                    ? "border-[#e5d4b1] bg-[#e5d4b1] text-black"
                    : "border-white/10 text-white/40 hover:border-white/30 hover:text-white"
                }`}
              >
                {item}
              </button>

            ))}

          </div>

        </div>

        {/* PRODUCTS */}

        <div
          id="new"
          className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-5 lg:grid-cols-4"
        >

          {loading
            ? Array.from({
                length: 4,
              }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse"
                >

                  <div className="aspect-[4/5] rounded-2xl bg-white/[0.05]" />

                  <div className="mt-4 h-3 w-2/3 rounded bg-white/[0.05]" />

                  <div className="mt-2 h-3 w-1/3 rounded bg-white/[0.05]" />

                </div>
              ))
            : filteredProducts.map(
                (product, index) => {

                  const originalPrice =
                    getOriginalPrice(product);

                  const discount =
                    getDiscount(product);

                  return (
                    <motion.article
                      key={product.id}
                      className="zach-product-card group relative cursor-pointer"
                      onClick={() =>
                        openProduct(product)
                      }
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.5,
                        delay: Math.min(index, 7) * 0.06,
                        ease: "easeOut",
                      }}
                      whileHover={{ y: -6 }}
                      whileTap={{ scale: 0.97 }}
                    >
                    
                   {/* IMAGE */}

                      <div className="zach-product-media relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/5 bg-[#111] transition duration-500 group-hover:-translate-y-1 group-hover:border-[#e5d4b1]/25 group-hover:shadow-[0_22px_45px_-18px_rgba(229,212,177,0.3)]">

  {product.image_url ? (

    <img
      src={product.image_url}
      alt={product.name}
      className="zach-product-image h-full w-full object-cover"
    />

  ) : (

    <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#252525,#090909_65%)]">

      <span className="font-serif text-5xl italic text-white/10">
        Z
      </span>

      <span className="mt-3 text-[8px] tracking-[0.4em] text-white/20">
        ZACH DARKWEAR
      </span>

    </div>

  )}

   </div>
                        {/* NEW */}

                        {index < 2 && (
                          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-[8px] font-bold tracking-widest text-black">
                            NEW
                          </span>
                        )}

                        {/* DISCOUNT */}

                        {discount > 0 && (
                          <span className="absolute bottom-3 left-3 rounded-full bg-[#e5d4b1] px-3 py-1 text-[8px] font-bold tracking-widest text-black">
                            {discount}% OFF
                          </span>
                        )}

                        {/* WISHLIST */}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();

                            toggleWishlist(
                              product.id
                            );
                          }}
                          className="zach-float-action absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-lg backdrop-blur-md transition hover:bg-white hover:text-black"
                        >
                          {wishlist.includes(
                            product.id
                          )
                            ? "♥"
                            : "♡"}
                        </button>

                      

                        {/* VIEW PRODUCT + ADD TO BAG */}

<div
  className="absolute inset-x-3 bottom-3 flex gap-2
  translate-y-0 opacity-100
  lg:translate-y-2 lg:opacity-0
  lg:transition lg:duration-300
  lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
>
  {/* ADD TO BAG */}

  <button
    onClick={(e) => {
      e.stopPropagation();

      addToCart(
        product,
        1,
        product.sizes?.[0] || ""
      );
    }}
    disabled={product.stock <= 0}
    className="zach-magnetic-btn flex-1 rounded-xl bg-white py-3 text-[9px] font-bold tracking-widest text-black shadow-xl transition hover:bg-[#e5d4b1] disabled:cursor-not-allowed disabled:bg-white/40"
  >
    {product.stock > 0 ? "ADD TO BAG" : "SOLD OUT"}
  </button>

  {/* VIEW PRODUCT */}

  <button
    onClick={(e) => {
      e.stopPropagation();

      router.push(`/product/${product.id}`);
    }}
    className="zach-magnetic-btn flex-1 rounded-xl border border-white/20 bg-black/70 py-3 text-[9px] font-bold tracking-widest text-white backdrop-blur-md transition hover:bg-white hover:text-black"
  >
    VIEW PRODUCT
  </button>
</div>

                      {/* INFO */}

                      <div className="mt-4">

                        <p className="text-[8px] uppercase tracking-[0.25em] text-white/30">
                          {product.category}
                        </p>

                        <div className="mt-1 flex items-start justify-between gap-3">

                          <h3 className="text-sm font-medium text-white/85 sm:text-base">
                            {product.name}
                          </h3>

                          <div className="shrink-0 text-right">

                            <p className="text-sm text-white/70">
                              ₹
                              {Number(
                                product.price
                              ).toLocaleString(
                                "en-IN"
                              )}
                            </p>

                            {originalPrice && (
                              <p className="text-[10px] text-white/25 line-through">
                                ₹
                                {originalPrice.toLocaleString(
                                  "en-IN"
                                )}
                              </p>
                            )}

                          </div>

                        </div>

                        <p className="mt-2 line-clamp-1 text-[11px] text-white/30">
                          {product.description ||
                            "Premium Zach darkwear essential."}
                        </p>

                        <div className="mt-3 flex items-center justify-between">

                          <div className="flex gap-2">

                            {(product.sizes || [])
                              .slice(0, 4)
                              .map(
                                (size) => (
                                  <span
                                    key={size}
                                    className="text-[8px] text-white/25"
                                  >
                                    {size}
                                  </span>
                                )
                              )}

                          </div>

                          <span className="text-[8px] uppercase tracking-widest text-white/20">
                            {product.stock > 0
                              ? `${product.stock} left`
                              : "Sold out"}
                          </span>

                        </div>

                      </div>

                                                   </motion.article>
                );
              })}
          </div>

        {!loading &&
          filteredProducts.length === 0 && (
            <div className="py-24 text-center">

              <p className="font-serif text-3xl text-white/30">
                Nothing found.
              </p>

              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
                className="mt-5 text-xs uppercase tracking-widest text-[#cdbb98]"
              >
                Clear filters
              </button>

            </div>
          )}

      </section>

      {/* WISHLIST ANCHOR */}

      <div id="wishlist" className="h-0" />

      {/* EDITORIAL */}

      <section className="border-y border-white/10 bg-[#0b0b0b]">

        <div
          ref={editorialReveal.ref}
          className={`zach-reveal mx-auto grid max-w-7xl lg:grid-cols-2 ${
            editorialReveal.visible
              ? "zach-reveal-visible"
              : ""
          }`}
        >

          <div className="flex min-h-[450px] items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#252525,#090909_65%)]">

            <div className="flex h-52 w-52 items-center justify-center rounded-full border border-[#cdbb98]/20">

              <div className="flex h-40 w-40 items-center justify-center rounded-full border border-white/10">

                <span className="font-serif text-8xl italic text-[#cdbb98]/30">
                  Z
                </span>

              </div>

            </div>

          </div>

          <div className="flex items-center px-7 py-20 sm:px-12 lg:px-20">

            <div>

              <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
                THE ZACH STANDARD
              </p>

              <h2 className="mt-5 font-serif text-5xl leading-tight">

                Less noise.
                <br />

                <span className="italic text-white/45">
                  More character.
                </span>

              </h2>

              <p className="mt-6 max-w-md text-sm leading-7 text-white/40">
                Zach is built around strong silhouettes, heavyweight
                textures and a darker American aesthetic. Clothes for
                people who would rather create their own rules.
              </p>

              <a
                href="#shop"
                className="mt-8 inline-block border-b border-[#cdbb98] pb-2 text-[10px] tracking-[0.3em] text-[#cdbb98]"
              >
                DISCOVER ZACH →
              </a>

            </div>

          </div>

        </div>

      </section>

      {/* NEWSLETTER */}

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">

        <div
          ref={newsletterReveal.ref}
          className={`zach-reveal rounded-[2rem] border border-white/10 bg-white/[0.025] px-6 py-14 text-center sm:px-10 ${
            newsletterReveal.visible
              ? "zach-reveal-visible"
              : ""
          }`}
        >

          <p className="text-[9px] tracking-[0.4em] text-[#cdbb98]">
            JOIN THE DARK SIDE
          </p>

          <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
            Don't miss the next drop.
          </h2>

          <p className="mx-auto mt-4 max-w-md text-sm text-white/35">
            New collections, limited drops and stories from Zach.
          </p>

          <div className="mx-auto mt-8 flex max-w-md overflow-hidden rounded-full border border-white/10 bg-black transition-colors duration-300 focus-within:border-[#e5d4b1]/50">

            <input
              type="email"
              placeholder="Your email address"
              className="min-w-0 flex-1 bg-transparent px-5 py-3 text-sm outline-none placeholder:text-white/25"
            />

            <button className="zach-shine bg-[#e5d4b1] px-6 text-[10px] font-bold tracking-widest text-black transition hover:bg-white">
              JOIN
            </button>

          </div>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="border-t border-white/10 bg-[#050505]">

        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">

          {/* BRAND */}

          <div className="sm:col-span-2 lg:col-span-1">

            <div className="flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#cdbb98]/30">

                <span className="font-serif text-xl italic text-[#cdbb98]">
                  Z
                </span>

              </div>

              <div>

                <p className="text-[7px] tracking-[0.45em] text-[#cdbb98]">
                  EST. 2026
                </p>

                <h2 className="font-serif text-3xl tracking-widest">
                  ZACH
                </h2>

              </div>

            </div>

            <p className="mt-5 max-w-xs text-xs leading-6 text-white/30">
              American-inspired darkwear for a new generation.
            </p>

          </div>

          {/* SHOP */}

          <div>

            <p className="text-[9px] tracking-[0.3em] text-white/60">
              SHOP
            </p>

            <div className="mt-5 space-y-3">

              {[
                "New In",
                "T-Shirts",
                "Shirts",
                "Hoodies",
                "Bottomwear",
              ].map((item) => (
                <a
                  key={item}
                  href="#shop"
                  className="block text-xs text-white/30 transition hover:text-white"
                >
                  {item}
                </a>
              ))}

            </div>

          </div>

          {/* HELP */}

          <div>

            <p className="text-[9px] tracking-[0.3em] text-white/60">
              HELP
            </p>

            <div className="mt-5 space-y-3">

              <a
                href="/auth"
                className="block text-xs text-white/30"
              >
                My Account
              </a>

              <a
                href="#"
                className="block text-xs text-white/30"
              >
                Shipping
              </a>

              <a
                href="#"
                className="block text-xs text-white/30"
              >
                Returns
              </a>

              <a
                href="#"
                className="block text-xs text-white/30"
              >
                Contact
              </a>

            </div>

          </div>

          {/* FOLLOW */}

          <div>

            <p className="text-[9px] tracking-[0.3em] text-white/60">
              FOLLOW
            </p>

            <a
             href="https://www.instagram.com/zachdarkwear/"
              target="_blank"
              rel="noreferrer"
              className="mt-5 block text-xs text-white/30 transition hover:text-white"
            >
              Instagram
            </a>

          </div>

        </div>

        {/* COPYRIGHT */}

        <div className="border-t border-white/10 px-5 py-7">

          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">

            <p className="text-[9px] tracking-[0.18em] text-white/20">
              © 2026 ZACH. ALL RIGHTS RESERVED.
            </p>

            <p className="text-[9px] tracking-[0.15em] text-white/25">
              DESIGNED & DEVELOPED BY{" "}
              <span className="text-white/50">
                ER. JUNAID TASLEEM
              </span>
            </p>

          </div>

        </div>

      </footer>

      {/* CART DRAWER */}

      <CartDrawer
        cart={cart}
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
        updateCartQuantity={
          updateCartQuantity
        }
        removeFromCart={
          removeFromCart
        }
        subtotal={subtotal}
        deliveryCost={deliveryCost}
        cartTotal={cartTotal}
      />

    </main>
  );
}

// ======================================================
// CART DRAWER
// ======================================================

function CartDrawer({
  cart,
  cartOpen,
  setCartOpen,
  updateCartQuantity,
  removeFromCart,
  subtotal,
  deliveryCost,
  cartTotal,
}: {
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (value: boolean) => void;
  updateCartQuantity: (
    index: number,
    change: number
  ) => void;
  removeFromCart: (index: number) => void;
  subtotal: number;
  deliveryCost: number;
  cartTotal: number;
}) {
  const router = useRouter();

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[100]">

          {/* BACKDROP */}

          <motion.button
            onClick={() =>
              setCartOpen(false)
            }
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            aria-label="Close cart"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />

          {/* DRAWER */}

          <motion.aside
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0b0b0b] shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 32,
            }}
          >

        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">

          <div>

            <p className="text-[8px] tracking-[0.35em] text-[#cdbb98]">
              ZACH DARKWEAR
            </p>

            <h2 className="mt-1 font-serif text-2xl">
              Your Bag
            </h2>

          </div>

          <button
            onClick={() =>
              setCartOpen(false)
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 hover:bg-white hover:text-black"
          >
            ×
          </button>

        </div>

        {/* ITEMS */}

        <div className="flex-1 overflow-y-auto px-6 py-5">

          {cart.length === 0 ? (

            <div className="flex h-full flex-col items-center justify-center text-center">

              <p className="font-serif text-3xl text-white/20">
                Your bag is empty.
              </p>

              <p className="mt-3 text-xs text-white/30">
                Discover something worth wearing.
              </p>

              <button
                onClick={() =>
                  setCartOpen(false)
                }
                className="mt-7 rounded-full bg-white px-6 py-3 text-[10px] font-bold tracking-widest text-black"
              >
                CONTINUE SHOPPING
              </button>

            </div>

          ) : (

            <div className="space-y-4">

              {cart.map(
                (item, index) => (

                  <div
                    key={`${item.product.id}-${item.size}-${index}`}
                    className="rounded-2xl border border-white/10 bg-white/[0.02] p-3"
                  >

                    <div className="flex gap-4">

                      {/* IMAGE */}

                      <div className="h-28 w-20 shrink-0 overflow-hidden rounded-xl bg-[#151515]">

                        {item.product.image_url ? (

                          <img
                            src={
                              item.product.image_url
                            }
                            alt={
                              item.product.name
                            }
                            className="h-full w-full object-cover"
                          />

                        ) : (

                          <div className="flex h-full items-center justify-center font-serif text-xl text-white/10">
                            Z
                          </div>

                        )}

                      </div>

                      {/* INFO */}

                      <div className="min-w-0 flex-1">

                        <p className="text-[8px] uppercase tracking-widest text-white/30">
                          {
                            item.product
                              .category
                          }
                        </p>

                        <h3 className="mt-1 text-sm">
                          {
                            item.product
                              .name
                          }
                        </h3>

                        <div className="mt-2 flex items-center gap-3">

                          <p className="text-sm text-white/70">
                            ₹
                            {Number(
                              item.product.price
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </p>

                          {item.size && (
                            <span className="rounded-md border border-white/10 px-2 py-1 text-[9px] text-white/40">
                              Size{" "}
                              {item.size}
                            </span>
                          )}

                        </div>

                        {/* QUANTITY */}

                        <div className="mt-3 flex items-center justify-between">

                          <div className="flex h-8 items-center overflow-hidden rounded-lg border border-white/10">

                            <button
                              onClick={() =>
                                updateCartQuantity(
                                  index,
                                  -1
                                )
                              }
                              className="h-full w-8 text-sm text-white/50 hover:bg-white/10"
                            >
                              −
                            </button>

                            <span className="flex h-full w-8 items-center justify-center border-x border-white/10 text-[10px]">
                              {
                                item.quantity
                              }
                            </span>

                            <button
                              onClick={() =>
                                updateCartQuantity(
                                  index,
                                  1
                                )
                              }
                              disabled={
                                item.quantity >=
                                item.product
                                  .stock
                              }
                              className="h-full w-8 text-sm text-white/50 hover:bg-white/10 disabled:opacity-20"
                            >
                              +
                            </button>

                          </div>

                          <button
                            onClick={() =>
                              removeFromCart(
                                index
                              )
                            }
                            className="text-[8px] tracking-widest text-red-300/50 hover:text-red-300"
                          >
                            REMOVE
                          </button>

                        </div>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </div>

        {/* FOOTER */}

        {cart.length > 0 && (

          <div className="border-t border-white/10 p-6">

            <div className="flex justify-between text-sm">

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

            <div className="mt-3 flex justify-between text-sm">

              <span className="text-white/40">
                Delivery
              </span>

              <span
                className={
                  deliveryCost === 0
                    ? "text-[#cdbb98]"
                    : "text-white/70"
                }
              >
                {deliveryCost === 0
                  ? "FREE"
                  : `₹${deliveryCost.toLocaleString(
                      "en-IN"
                    )}`}
              </span>

            </div>

            {deliveryCost > 0 && (
              <p className="mt-2 text-[10px] text-white/25">
                Add ₹
                {(
                  FREE_SHIPPING_THRESHOLD -
                  subtotal
                ).toLocaleString(
                  "en-IN"
                )}{" "}
                more for FREE delivery.
              </p>
            )}

            <div className="mt-5 flex justify-between border-t border-white/10 pt-5">

              <span className="text-sm text-white/40">
                Total
              </span>

              <span className="text-lg">
                ₹
                {cartTotal.toLocaleString(
                  "en-IN"
                )}
              </span>

            </div>

            <button
              type="button"
              onClick={() => {
                router.push("/checkout");
              }}
              className="zach-shine mt-5 w-full rounded-xl bg-[#e5d4b1] py-4 text-sm font-bold tracking-widest text-black transition hover:bg-white"
            >
              PROCEED TO CHECKOUT
            </button>

          </div>

        )}

          </motion.aside>

        </div>
      )}
    </AnimatePresence>
  );
}
