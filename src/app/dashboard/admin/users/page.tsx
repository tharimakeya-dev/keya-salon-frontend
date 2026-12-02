"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ShieldBan, ShieldCheck, Eye, X, User } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { apiRequest } from "@/lib/api";
import type { UserProfile } from "@/types";

function ManageUsersContent() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [blockTarget, setBlockTarget] = useState<UserProfile | null>(null);
  const [updating, setUpdating] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiRequest<{ success: boolean; data: UserProfile[] }>(
        "/api/users",
        { auth: true }
      );
      setUsers(res.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleConfirmBlockToggle() {
    if (!blockTarget) return;
    const userId = blockTarget._id || blockTarget.id;
    const nextBlocked = !blockTarget.isBlocked;

    try {
      setUpdating(true);
      await apiRequest(`/api/users/${userId}/block`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ isBlocked: nextBlocked }),
      });
      toast.success(
        nextBlocked
          ? `${blockTarget.name} has been blocked.`
          : `${blockTarget.name} has been unblocked.`
      );
      setBlockTarget(null);
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update user status."
      );
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-[#1F1A17] sm:text-3xl">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-[#6B5E57]">
          View registered customers and manage platform access by blocking or
          unblocking accounts.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading registered customers..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {error}
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE3DC] bg-white p-12 text-center text-sm text-[#6B5E57]">
          No registered customers found yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#EAE3DC] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-[#EAE3DC] bg-[#FAF8F5] text-xs uppercase text-[#6B5E57]">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Phone</th>
                  <th className="px-4 py-3.5">Appointments</th>
                  <th className="px-4 py-3.5">Account Status</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE6]">
                {users.map((customer) => {
                  const key = customer._id || customer.id;
                  return (
                    <tr key={key} className="hover:bg-[#FCFBF9]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {customer.image ? (
                            <img
                              src={customer.image}
                              alt={customer.name}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F9EEF0] text-sm font-bold text-[#A84A5C]">
                              {customer.name?.charAt(0)?.toUpperCase() || (
                                <User className="h-4 w-4" />
                              )}
                            </span>
                          )}
                          <div>
                            <p className="font-semibold text-[#1F1A17]">
                              {customer.name}
                            </p>
                            <p className="text-xs text-[#6B5E57]">
                              {customer.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[#574C45]">
                        {customer.phone || "—"}
                      </td>
                      <td className="px-4 py-4 font-medium text-[#1F1A17]">
                        {customer.totalAppointments ?? 0}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge
                          status={customer.isBlocked ? "blocked" : "active"}
                        />
                      </td>
                      <td className="px-4 py-4 text-xs text-[#6B5E57]">
                        {customer.createdAt
                          ? new Date(customer.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(customer)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#EAE3DC] px-2.5 py-1.5 text-xs font-medium text-[#1F1A17] hover:bg-[#FAF8F5]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </button>

                          <button
                            type="button"
                            onClick={() => setBlockTarget(customer)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                              customer.isBlocked
                                ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            }`}
                          >
                            {customer.isBlocked ? (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <ShieldBan className="h-3.5 w-3.5" />
                                Block
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#EAE3DC] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#F1EAE3] pb-4">
              <h3 className="font-display text-xl font-bold text-[#1F1A17]">
                Customer Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1 text-[#6B5E57] hover:bg-[#FAF8F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-4">
              {selectedUser.image ? (
                <img
                  src={selectedUser.image}
                  alt={selectedUser.name}
                  className="h-14 w-14 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F9EEF0] text-lg font-bold text-[#A84A5C]">
                  {selectedUser.name?.charAt(0)?.toUpperCase()}
                </span>
              )}
              <div>
                <p className="font-display text-lg font-bold text-[#1F1A17]">
                  {selectedUser.name}
                </p>
                <p className="text-sm text-[#6B5E57]">{selectedUser.email}</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-[#FAF8F5] p-4 text-sm">
              <div>
                <p className="text-xs text-[#6B5E57]">Role</p>
                <p className="font-medium capitalize text-[#1F1A17]">
                  {selectedUser.role}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B5E57]">Status</p>
                <div className="mt-0.5">
                  <StatusBadge
                    status={selectedUser.isBlocked ? "blocked" : "active"}
                  />
                </div>
              </div>
              <div>
                <p className="text-xs text-[#6B5E57]">Phone</p>
                <p className="font-medium text-[#1F1A17]">
                  {selectedUser.phone || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B5E57]">Total Appointments</p>
                <p className="font-medium text-[#1F1A17]">
                  {selectedUser.totalAppointments ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(blockTarget)}
        title={
          blockTarget?.isBlocked ? "Unblock Customer?" : "Block Customer?"
        }
        description={
          blockTarget?.isBlocked
            ? `Unblocking ${blockTarget.name} will restore their access to Keya Salon protected features.`
            : `Blocking ${blockTarget?.name} will immediately prevent them from accessing protected platform features.`
        }
        confirmLabel={blockTarget?.isBlocked ? "Unblock User" : "Block User"}
        destructive={!blockTarget?.isBlocked}
        loading={updating}
        onConfirm={handleConfirmBlockToggle}
        onCancel={() => setBlockTarget(null)}
      />
    </div>
  );
}

export default function ManageUsersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell role="admin">
        <ManageUsersContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}
