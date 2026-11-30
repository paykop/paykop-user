"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Search, Sprout, ShieldCheck, Scale, Clock, X } from "lucide-react";
import { useCategories, useFarmProducts } from "@/lib/queries/hooks";
import { ProductCard } from "@/components/product/ProductCard";
import { Container } from "@/components/ui/Container";
import { SkeletonGrid } from "@/components/ui/SkeletonGrid";

function FarmContent() {
  const searchParams = useSearchParams();
  const highlightedProductId = searchParams.get("productId");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  const { data: farmProducts = [], isLoading: productsLoading } = useFarmProducts(50);
  const { data: farmCategories = [] } = useCategories("farm");

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return farmProducts.filter((p) => {
      if (selectedCategoryId && p.category_id !== selectedCategoryId) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    });
  }, [farmProducts, searchQuery, selectedCategoryId]);

  const sortedProducts = useMemo(() => {
    if (!highlightedProductId) return filteredProducts;
    const idNum = Number(highlightedProductId);
    return [...filteredProducts].sort((a, b) => {
      if (a.id === idNum) return -1;
      if (b.id === idNum) return 1;
      return 0;
    });
  }, [filteredProducts, highlightedProductId]);

  return (
    <div className="space-y-8 pb-20">
      {/* Hero Header */}
      <section className="bg-gradient-to-r from-[#1B5E20] via-[#2E7D32] to-[#388E3C] text-white py-10 sm:py-14 rounded-b-3xl shadow-md">
        <Container className="space-y-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-100 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Paykop</span>
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-emerald-100 text-xs font-bold uppercase tracking-wider">
                <Sprout className="w-3.5 h-3.5 text-emerald-300" />
                <span>Paykop Farm</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                Fresh Farm Harvest &amp; Crops
              </h1>
              <p className="text-sm sm:text-base text-emerald-100/90">
                Direct-from-farmer vegetables, fruits, grains, and organic produce with weight-based metric pricing and 0% GST.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-white/10 border border-white/15 space-y-1">
                <Scale className="w-4 h-4 text-emerald-200" />
                <span className="font-bold block">Metric Pricing</span>
                <span className="text-[11px] text-emerald-100/80 block">Per kg / g</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 border border-white/15 space-y-1">
                <Clock className="w-4 h-4 text-emerald-200" />
                <span className="font-bold block">24h Harvest</span>
                <span className="text-[11px] text-emerald-100/80 block">Farm fresh</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 border border-white/15 space-y-1">
                <ShieldCheck className="w-4 h-4 text-emerald-200" />
                <span className="font-bold block">0% GST</span>
                <span className="text-[11px] text-emerald-100/80 block">Tax-exempt</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Search & Category Filters */}
      <Container className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fresh vegetables, fruits, grains..."
              className="w-full pl-10 pr-9 py-2.5 rounded-full border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {farmCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategoryId(null)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  selectedCategoryId === null
                    ? "bg-[#1B5E20] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All Produce
              </button>
              {farmCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setSelectedCategoryId(selectedCategoryId === cat.id ? null : cat.id)
                  }
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    selectedCategoryId === cat.id
                      ? "bg-[#1B5E20] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Grid */}
        {productsLoading ? (
          <SkeletonGrid />
        ) : sortedProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {sortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-emerald-50/50 rounded-3xl border border-emerald-100 space-y-3">
            <Sprout className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="text-base font-bold text-slate-800">
              {searchQuery || selectedCategoryId
                ? "No matching farm produce found"
                : "Fresh harvest arriving daily"}
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {searchQuery || selectedCategoryId
                ? "Try clearing your search or selecting a different category."
                : "Local farmers are updating today's harvest inventory. Check back shortly!"}
            </p>
            {(searchQuery || selectedCategoryId) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategoryId(null);
                }}
                className="px-4 py-2 rounded-full bg-[#1B5E20] text-white text-xs font-bold hover:bg-[#2E7D32] cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </Container>
    </div>
  );
}

export default function FarmPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs text-gray-400">Loading Paykop Farm...</div>}>
      <FarmContent />
    </Suspense>
  );
}
