"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { api, type Deal } from "@/lib/api";

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "cloud", label: "Cloud" },
  { value: "marketing", label: "Marketing" },
  { value: "analytics", label: "Analytics" },
  { value: "productivity", label: "Productivity" },
  { value: "design", label: "Design" },
  { value: "development", label: "Development" },
  { value: "other", label: "Other" },
];

const ACCESS_LEVELS = [
  { value: "all", label: "All" },
  { value: "unlocked", label: "Open" },
  { value: "locked", label: "Verified Only" },
];

function DealCard({ deal }: { deal: Deal }) {
  return (
    <Link href={`/deals/${deal._id}`}>
      <motion.article
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        whileHover={{ y: -4 }}
        className={`group relative overflow-hidden rounded-2xl border bg-white shadow-sm transition dark:bg-slate-900 ${
          deal.isLocked
            ? "border-amber-200 dark:border-amber-900/50"
            : "border-slate-200 dark:border-slate-700"
        }`}
      >
        {deal.isLocked && (
          <div className="absolute right-3 top-3 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
            Verified Only
          </div>
        )}
        <div className="p-6">
          <span className="text-xs font-medium uppercase tracking-wider text-brand-600 dark:text-brand-400">
            {deal.category}
          </span>
          <h3 className="mt-2 text-xl font-semibold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
            {deal.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-slate-600 dark:text-slate-400">{deal.description}</p>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {deal.partnerName}
            </span>
            {deal.discountValue && (
              <span className="rounded-lg bg-brand-100 px-2.5 py-1 text-sm font-medium text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
                {deal.discountValue}
              </span>
            )}
          </div>
        </div>
      </motion.article>
    </Link>
  );
}

function DealSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="p-6">
        <div className="h-3 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-3 h-6 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-2 h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-4 flex justify-between">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-6 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>
    </div>
  );
}

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [accessLevel, setAccessLevel] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    const level = params.get("accessLevel");
    if (level && ["all", "locked", "unlocked"].includes(level)) setAccessLevel(level);
  }, []);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      api.deals
        .list({
          category: category !== "all" ? category : undefined,
          accessLevel: accessLevel !== "all" ? accessLevel : undefined,
          search: search.trim() || undefined,
        })
        .then(({ deals }) => setDeals(deals))
        .catch(() => setDeals([]))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [category, accessLevel, search]);

  return (
    <div className="pt-24 pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Deals</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Browse exclusive SaaS deals for startups
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="relative flex-1">
            <input
              type="search"
              placeholder="Search deals..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-4 pr-10 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            <select
              value={accessLevel}
              onChange={(e) => setAccessLevel(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
            >
              {ACCESS_LEVELS.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
          </div>
        </motion.div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <DealSkeleton key={i} />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {deals.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-16 text-center dark:border-slate-700 dark:bg-slate-800/50"
              >
                <p className="text-slate-600 dark:text-slate-400">No deals match your filters.</p>
              </motion.div>
            ) : (
              <motion.div
                layout
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {deals.map((deal) => (
                  <DealCard key={deal._id} deal={deal} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
