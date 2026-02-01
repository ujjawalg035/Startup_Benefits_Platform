"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { api, type Deal } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export default function DealDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { user } = useAuth();
  const [deal, setDeal] = useState<Deal | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.deals
      .get(id)
      .then(({ deal }) => setDeal(deal))
      .catch(() => setDeal(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleClaim = async () => {
    if (!user) {
      setError("Please log in to claim this deal.");
      return;
    }
    if (deal?.isLocked && !user.verified) {
      setError("This deal requires a verified account.");
      return;
    }
    setClaiming(true);
    setError("");
    try {
      await api.deals.claim(id);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to claim");
    } finally {
      setClaiming(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-24 pb-16">
        <div className="mx-auto max-w-3xl px-4">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-6 h-12 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-4 h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="pt-24 pb-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Deal not found</h1>
          <Link href="/deals" className="mt-4 inline-block text-brand-600 hover:underline dark:text-brand-400">
            Back to deals
          </Link>
        </div>
      </div>
    );
  }

  const canClaim = user && (!deal.isLocked || user.verified);

  return (
    <div className="pt-24 pb-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Link
            href="/deals"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            ← Back to deals
          </Link>
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
                {deal.category}
              </span>
              {deal.isLocked && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                  Verified account required
                </span>
              )}
            </div>
            <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">{deal.title}</h1>
            {deal.discountValue && (
              <p className="mt-2 text-lg font-medium text-brand-600 dark:text-brand-400">
                {deal.discountValue}
              </p>
            )}
            <div className="mt-6 space-y-4 text-slate-600 dark:text-slate-400">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">Description</h3>
                <p className="mt-1 whitespace-pre-wrap">{deal.description}</p>
              </div>
              {deal.partnerInfo && (
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Partner</h3>
                  <p className="mt-1">{deal.partnerInfo}</p>
                  <p className="mt-1 font-medium">{deal.partnerName}</p>
                </div>
              )}
              {deal.eligibilityConditions && (
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Eligibility</h3>
                  <p className="mt-1">{deal.eligibilityConditions}</p>
                </div>
              )}
            </div>
            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 text-sm text-red-600 dark:text-red-400"
              >
                {error}
              </motion.p>
            )}
            <motion.div
              whileHover={canClaim && !claiming ? { scale: 1.02 } : {}}
              whileTap={canClaim && !claiming ? { scale: 0.98 } : {}}
              className="mt-8"
            >
              {!user ? (
                <p className="text-slate-600 dark:text-slate-400">
                  <Link href="/deals" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
                    Log in
                  </Link>{" "}
                  to claim this deal.
                </p>
              ) : !canClaim ? (
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-200">
                  This deal requires account verification. Please contact support to verify your startup.
                </p>
              ) : (
                <button
                  onClick={handleClaim}
                  disabled={claiming}
                  className="rounded-xl bg-brand-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-700 disabled:opacity-60 dark:bg-brand-500 dark:hover:bg-brand-600"
                >
                  {claiming ? "Claiming..." : "Claim Deal"}
                </button>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
