"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CalendarDays, Check, Map, Shield, Users, X } from "lucide-react";
import { useApiToast } from "@/hooks/use-api-toast";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { Select } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

type Tab = "overview" | "users" | "spots" | "bookings";
type Role = "user" | "admin" | "superadmin";
interface AdminUser { _id: string; name: string; email: string; userRole: Role; createdAt?: string; }
interface AdminSpot { _id: string; title: string; location: string; category: string; price: number; images: string[]; status: "pending" | "approved" | "rejected"; isActive: boolean; ownerId?: { name?: string; email?: string }; createdAt: string; }
interface AdminBooking { _id: string; status: string; createdAt: string; userId?: { name?: string; email?: string }; spotId?: { title?: string; location?: string }; }

export default function SuperAdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { apiCall } = useApiToast();
  const [tab, setTab] = useState<Tab>("overview");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [spots, setSpots] = useState<AdminSpot[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") { router.replace("/auth/login"); return; }
    if (status === "authenticated" && session?.user?.userRole !== "superadmin") { router.replace("/"); return; }
    if (status !== "authenticated") return;
    let active = true;
    async function loadWorkspace() {
      try {
        const [usersResponse, spotsResponse, bookingsResponse] = await Promise.all([fetch("/api/sadmin/users"), fetch("/api/sadmin/spots"), fetch("/api/sadmin/bookings")]);
        const [usersPayload, spotsPayload, bookingsPayload] = await Promise.all([usersResponse.json(), spotsResponse.json(), bookingsResponse.json()]);
        if (!usersResponse.ok || !usersPayload.success) throw new Error(usersPayload.message || "Unable to load users.");
        if (!spotsResponse.ok || !spotsPayload.success) throw new Error(spotsPayload.message || "Unable to load spots.");
        if (!bookingsResponse.ok || !bookingsPayload.success) throw new Error(bookingsPayload.message || "Unable to load applications.");
        if (active) { setUsers(usersPayload.data || []); setSpots(spotsPayload.data || []); setBookings(bookingsPayload.data || []); }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load operations data.");
      } finally { if (active) setLoading(false); }
    }
    loadWorkspace();
    return () => { active = false; };
  }, [router, session?.user?.userRole, status]);

  const updateRole = async (userId: string, userRole: Role) => {
    const result = await apiCall(async () => { const response = await fetch(`/api/sadmin/users/${userId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userRole }) }); const payload = await response.json(); if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to update role."); return payload; }, { successMessage: "User role updated.", errorMessage: "Unable to update user role." });
    if (result) setUsers((current) => current.map((user) => user._id === userId ? { ...user, userRole } : user));
  };

  const reviewSpot = async (spotId: string, action: "approve" | "reject") => {
    const result = await apiCall(async () => { const response = await fetch(`/api/sadmin/spots/${spotId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) }); const payload = await response.json(); if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to review spot."); return payload; }, { successMessage: `Spot ${action}d.`, errorMessage: "Unable to review spot." });
    if (result) setSpots((current) => current.map((spot) => spot._id === spotId ? { ...spot, status: action === "approve" ? "approved" : "rejected" } : spot));
  };

  const pendingSpots = useMemo(() => spots.filter((spot) => spot.status === "pending"), [spots]);
  if (status === "loading" || loading) return <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><Skeleton className="h-12 w-80" /><Skeleton className="mt-8 h-32 w-full" /><Skeleton className="mt-8 h-96 w-full" /></main>;

  const tabs: { id: Tab; label: string; icon: typeof Users }[] = [{ id: "overview", label: "Overview", icon: Shield }, { id: "users", label: "Users", icon: Users }, { id: "spots", label: "Spots", icon: Map }, { id: "bookings", label: "Applications", icon: CalendarDays }];

  return <main className="bg-surface-muted"><div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Operations workspace</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Keep SafeTrip moving well.</h1><p className="mt-3 text-ink-muted">Manage users, review destination submissions, and monitor application activity.</p></div>{error && <div className="mt-6 rounded-xl border border-danger-100 bg-danger-50 px-4 py-3 text-sm text-danger-700" role="alert">{error}</div>}<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Card className="p-5"><Users className="h-5 w-5 text-brand-600" aria-hidden="true" /><p className="mt-4 text-sm text-ink-muted">Users</p><p className="mt-1 text-3xl font-bold text-ink">{users.length}</p></Card><Card className="p-5"><Map className="h-5 w-5 text-brand-600" aria-hidden="true" /><p className="mt-4 text-sm text-ink-muted">All spots</p><p className="mt-1 text-3xl font-bold text-ink">{spots.length}</p></Card><Card className="p-5"><Shield className="h-5 w-5 text-brand-600" aria-hidden="true" /><p className="mt-4 text-sm text-ink-muted">Pending approvals</p><p className="mt-1 text-3xl font-bold text-ink">{pendingSpots.length}</p></Card><Card className="p-5"><CalendarDays className="h-5 w-5 text-brand-600" aria-hidden="true" /><p className="mt-4 text-sm text-ink-muted">Applications</p><p className="mt-1 text-3xl font-bold text-ink">{bookings.length}</p></Card></div><div className="mt-10 border-b border-border"><div className="flex gap-5 overflow-x-auto" role="tablist" aria-label="Operations sections">{tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`flex shrink-0 items-center gap-2 border-b-2 px-1 pb-3 text-sm font-semibold ${tab === id ? "border-brand-600 text-brand-700" : "border-transparent text-ink-muted hover:text-ink"}`}><Icon className="h-4 w-4" aria-hidden="true" />{label}</button>)}</div></div>

{tab === "overview" && <section className="mt-8 grid gap-6 lg:grid-cols-2"><Card className="p-6"><h2 className="text-xl font-bold text-ink">Pending spot approvals</h2><p className="mt-2 text-sm text-ink-muted">Review submissions before they appear in the public destination guide.</p><div className="mt-6 space-y-3">{pendingSpots.length ? pendingSpots.slice(0, 5).map((spot) => <div key={spot._id} className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-ink">{spot.title}</p><p className="mt-1 text-xs text-ink-muted">{spot.ownerId?.name || "Partner"} · {spot.location}</p></div><div className="flex gap-2"><Button size="sm" onClick={() => reviewSpot(spot._id, "approve")}><Check className="h-4 w-4" aria-hidden="true" />Approve</Button><Button size="sm" variant="danger" onClick={() => reviewSpot(spot._id, "reject")}><X className="h-4 w-4" aria-hidden="true" />Reject</Button></div></div>) : <p className="text-sm text-ink-muted">There are no pending spot approvals.</p>}</div></Card><Card className="p-6"><h2 className="text-xl font-bold text-ink">Operational note</h2><p className="mt-3 text-sm leading-6 text-ink-muted">The previous dashboard displayed static logs and hardcoded system status. This view intentionally shows only data returned by the existing superadmin APIs. Audit-log integration remains a backend capability to add separately.</p><div className="mt-6 rounded-xl bg-surface-muted p-4 text-sm text-ink-muted">Live data sources: users, spots, and applications.</div></Card></section>}

{tab === "users" && <section className="mt-8"><Card className="overflow-hidden"><div className="border-b border-border p-5 sm:p-6"><h2 className="text-xl font-bold text-ink">User management</h2><p className="mt-2 text-sm text-ink-muted">Update roles through the existing server-authorized endpoint.</p></div>{users.length ? <div className="overflow-x-auto"><table className="min-w-[700px] w-full text-left text-sm"><thead className="bg-surface-muted text-xs uppercase tracking-wider text-ink-muted"><tr><th className="px-5 py-4 font-semibold">User</th><th className="px-5 py-4 font-semibold">Joined</th><th className="px-5 py-4 font-semibold">Role</th></tr></thead><tbody className="divide-y divide-border">{users.map((user) => <tr key={user._id}><td className="px-5 py-4"><p className="font-semibold text-ink">{user.name}</p><p className="mt-1 text-xs text-ink-muted">{user.email}</p></td><td className="px-5 py-4 text-ink-muted">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td><td className="px-5 py-4"><Select aria-label={`Role for ${user.name}`} value={user.userRole} onChange={(event) => updateRole(user._id, event.target.value as Role)} className="min-h-9 w-40 py-1.5 text-xs"><option value="user">User</option><option value="admin">Admin</option><option value="superadmin">Superadmin</option></Select></td></tr>)}</tbody></table></div> : <EmptyState title="No users found" />}</Card></section>}

{tab === "spots" && <section className="mt-8"><Card className="overflow-hidden"><div className="border-b border-border p-5 sm:p-6"><h2 className="text-xl font-bold text-ink">Spot management</h2><p className="mt-2 text-sm text-ink-muted">Approve submissions and monitor their current visibility state.</p></div>{spots.length ? <div className="divide-y divide-border">{spots.map((spot) => <div key={spot._id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"><ImageWithFallback src={spot.images?.[0]} alt={spot.title} className="h-20 w-full rounded-xl sm:w-28" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-ink">{spot.title}</h3><StatusBadge status={spot.status} /><Badge tone={spot.isActive ? "success" : "danger"}>{spot.isActive ? "Active" : "Disabled"}</Badge></div><p className="mt-1 text-sm text-ink-muted">{spot.location} · Owned by {spot.ownerId?.name || "Partner"}</p></div>{spot.status === "pending" && <div className="flex gap-2"><Button size="sm" onClick={() => reviewSpot(spot._id, "approve")}>Approve</Button><Button size="sm" variant="danger" onClick={() => reviewSpot(spot._id, "reject")}>Reject</Button></div>}</div>)}</div> : <EmptyState title="No spots found" />}</Card></section>}

{tab === "bookings" && <section className="mt-8"><Card className="overflow-hidden"><div className="border-b border-border p-5 sm:p-6"><h2 className="text-xl font-bold text-ink">Application monitoring</h2><p className="mt-2 text-sm text-ink-muted">Read-only overview from the existing superadmin application endpoint.</p></div>{bookings.length ? <div className="overflow-x-auto"><table className="min-w-[720px] w-full text-left text-sm"><thead className="bg-surface-muted text-xs uppercase tracking-wider text-ink-muted"><tr><th className="px-5 py-4 font-semibold">Traveler</th><th className="px-5 py-4 font-semibold">Spot</th><th className="px-5 py-4 font-semibold">Applied</th><th className="px-5 py-4 font-semibold">Status</th></tr></thead><tbody className="divide-y divide-border">{bookings.map((booking) => <tr key={booking._id}><td className="px-5 py-4"><p className="font-semibold text-ink">{booking.userId?.name || "Traveler"}</p><p className="mt-1 text-xs text-ink-muted">{booking.userId?.email || "—"}</p></td><td className="px-5 py-4"><p className="font-semibold text-ink">{booking.spotId?.title || "Unavailable"}</p><p className="mt-1 text-xs text-ink-muted">{booking.spotId?.location || "—"}</p></td><td className="px-5 py-4 text-ink-muted">{new Date(booking.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><StatusBadge status={booking.status} /></td></tr>)}</tbody></table></div> : <EmptyState title="No applications found" />}</Card></section>}
      </div></main>;
}
