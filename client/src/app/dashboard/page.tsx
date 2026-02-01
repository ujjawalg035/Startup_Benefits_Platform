"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { api, type Deal } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

type ClaimWithDeal = {
  _id: string;
  status: "pending" | "approved" | "rejected";
  createdAt?: string;
  deal: Deal;
};

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [claims, setClaims] = useState<ClaimWithDeal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api.claims
      .list()
      .then(({ claims }) => setClaims(claims as ClaimWithDeal[]))
      .catch(() => setClaims([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-24 pb-16">
        <div className="mx-auto max-w-md px-4 text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sign in required</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Log in to view your dashboard and claimed deals.
          </p>
          <Link
            href="/deals"
            className="mt-6 inline-block rounded-xl bg-brand-600 px-6 py-3 font-medium text-white hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-600"
          >
            Go to Deals
          </Link>
        </div>
      </div>
    );
  }

  const statusColors = {
    pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
    approved: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200",
  };

  return (
    <div className="pt-24 pb-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="font-semibold text-slate-900 dark:text-white">Profile</h2>
            <div className="mt-3 space-y-1 text-slate-600 dark:text-slate-400">
              <p><span className="font-medium">Name:</span> {user.name}</p>
              <p><span className="font-medium">Email:</span> {user.email}</p>
              <p>
                <span className="font-medium">Status:</span>{" "}
                {user.verified ? (
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                    Verified
                  </span>
                ) : (
                  <span className="rounded bg-slate-200 px-2 py-0.5 text-slate-600 dark:bg-slate-700 dark:text-slate-400">
                    Unverified
                  </span>
                )}
              </p>
            </div>
          </div>

          <h2 className="mt-10 text-xl font-semibold text-slate-900 dark:text-white">Claimed Deals</h2>
          {loading ? (
            <div className="mt-4 space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50"
                />
              ))}
            </div>
          ) : claims.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center dark:border-slate-700 dark:bg-slate-800/50"
            >
              <p className="text-slate-600 dark:text-slate-400">You haven&apos;t claimed any deals yet.</p>
              <Link
                href="/deals"
                className="mt-4 inline-block font-medium text-brand-600 hover:underline dark:text-brand-400"
              >
                Browse deals →
              </Link>
            </motion.div>
          ) : (
            <div className="mt-4 space-y-4">
              {claims.map((claim, i) => (
                <motion.div
                  key={claim._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/deals/${claim.deal._id}`}
                        className="text-lg font-semibold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                      >
                        {claim.deal.title}
                      </Link>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {claim.deal.partnerName}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-medium ${statusColors[claim.status]}`}
                    >
                      {claim.status}
                    </span>
                  </div>
                  {claim.deal.discountValue && (
                    <p className="mt-2 text-sm text-brand-600 dark:text-brand-400">
                      {claim.deal.discountValue}
                    </p>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
