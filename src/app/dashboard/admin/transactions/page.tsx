"use client";

import React, { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { apiRequest } from "@/lib/api";
import type { Transaction } from "@/types";

function shortenSessionId(sessionId: string) {
  if (!sessionId) return "—";
  if (sessionId.length <= 20) return sessionId;
  return `${sessionId.slice(0, 12)}...${sessionId.slice(-6)}`;
}

function TransactionsContent() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadTransactions() {
      try {
        setLoading(true);
        const res = await apiRequest<{ success: boolean; data: Transaction[] }>(
          "/api/payments/transactions",
          { auth: true }
        );
        if (!active) return;
        setTransactions(res.data || []);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load payment transactions."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTransactions();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-[#1F1A17] sm:text-3xl">
          Payment Transactions
        </h1>
        <p className="mt-1 text-sm text-[#6B5E57]">
          Read-only log of verified Stripe Checkout payments. Records are
          updated exclusively via verified Stripe webhooks.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading payment transactions..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {error}
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE3DC] bg-white p-12 text-center text-sm text-[#6B5E57]">
          No payment transactions recorded yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#EAE3DC] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-[#EAE3DC] bg-[#FAF8F5] text-xs uppercase text-[#6B5E57]">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Related Service</th>
                  <th className="px-4 py-3.5">Appointment Date</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Currency</th>
                  <th className="px-4 py-3.5">Stripe Session Ref</th>
                  <th className="px-4 py-3.5">Payment Status</th>
                  <th className="px-5 py-3.5">Transaction Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE6]">
                {transactions.map((tx) => {
                  const customer =
                    typeof tx.customerId === "object" ? tx.customerId : null;
                  const appointment =
                    typeof tx.appointmentId === "object"
                      ? tx.appointmentId
                      : null;
                  const service = appointment?.serviceId || null;

                  return (
                    <tr key={tx._id} className="hover:bg-[#FCFBF9]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#1F1A17]">
                          {customer?.name || "Customer"}
                        </p>
                        <p className="text-xs text-[#6B5E57]">
                          {customer?.email || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#1F1A17]">
                          {service?.serviceName || "Salon Service"}
                        </p>
                        <p className="text-xs text-[#6B5E57]">
                          {service?.category || ""}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-[#574C45]">
                        {appointment?.appointmentDate || "—"}
                        {appointment?.timeSlot
                          ? ` · ${appointment.timeSlot}`
                          : ""}
                      </td>
                      <td className="px-4 py-4 font-semibold text-[#1F1A17]">
                        ${tx.amount.toFixed(2)}
                      </td>
                      <td className="px-4 py-4 uppercase text-[#574C45]">
                        {tx.currency}
                      </td>
                      <td
                        className="px-4 py-4 font-mono text-xs text-[#574C45]"
                        title={tx.stripeSessionId}
                      >
                        {shortenSessionId(tx.stripeSessionId)}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="px-5 py-4 text-xs text-[#6B5E57]">
                        {new Date(tx.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell role="admin">
        <TransactionsContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}
