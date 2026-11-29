"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CalendarDays, Edit3, Eye, MapPin, Plus, Power, Store } from "lucide-react";
import { useApiToast } from "@/hooks/use-api-toast";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { Select } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

interface Spot {
  _id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  price: number;
  images: string[];
  status: "pending" | "approved" | "rejected";
  isActive: boolean;
  createdAt: string;
}

interface Booking {
  _id: string;
  status: "pending" | "accepted" | "rejected" | "completed";
  paymentMethod?: string;
  userId?: { name?: string; email?: string };
  spotId?: { title?: string; location?: string; price?: number };
  createdAt: string;
}

type TabType = "spots" | "bookings";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { apiCall } = useApiToast();
  const [activeTab, setActiveTab] = useState<TabType>("spots");
  const [spots, setSpots] = useState<Spot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingSort, setBookingSort] = useState("newest");
  const [toggleTarget, setToggleTarget] = useState<Spot | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/login");
      return;
    }
    if (status === "authenticated" && session?.user?.userRole !== "admin") {
      router.replace("/");
      return;
    }
    if (status !== "authenticated") return;

    let active = true;
    async function loadTab() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(activeTab === "spots" ? "/api/admin/spots/my-spots" : "/api/admin/bookings");
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to load workspace data.");
        if (active) {
          if (activeTab === "spots") setSpots(payload.data || []);
          else setBookings(payload.data || []);
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load workspace data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTab();
    return () => { active = false; };
  }, [activeTab, router, session?.user?.userRole, status]);

  const toggleSpot = async () => {
    if (!toggleTarget) return;
    const spot = toggleTarget;
    setToggleTarget(null);
    const result = await apiCall(
      async () => {
        const response = await fetch(`/api/admin/spots/${spot._id}`, { method: "DELETE" });
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to update spot status.");
        return payload;
      },
      { successMessage: `Spot ${spot.isActive ? "disabled" : "enabled"}.`, errorMessage: "Unable to update spot status." },
    );
    if (result) setSpots((current) => current.map((item) => item._id === spot._id ? { ...item, isActive: !spot.isActive } : item));
  };

  const updateBookingStatus = async (bookingId: string, nextStatus: Booking["status"]) => {
    const result = await apiCall(
      async () => {
        const response = await fetch(`/api/admin/bookings/${bookingId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus }) });
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to update booking.");
        return payload;
      },
      { successMessage: "Booking status updated.", errorMessage: "Unable to update booking status." },
    );
    if (result) setBookings((current) => current.map((booking) => booking._id === bookingId ? { ...booking, status: nextStatus } : booking));
  };

  const sortedBookings = useMemo(() => [...bookings].sort((a, b) => bookingSort === "oldest" ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() : bookingSort === "status" ? a.status.localeCompare(b.status) : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [bookingSort, bookings]);

  if (status === "loading" || loading) return <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><Skeleton className="h-12 w-72" /><Skeleton className="mt-8 h-32 w-full" /><Skeleton className="mt-8 h-96 w-full" /></main>;

  return (
    <main className="bg-surface-muted">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Partner workspace</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Manage your SafeTrip presence.</h1><p className="mt-3 text-ink-muted">Review your spots and respond to traveler applications.</p></div><ButtonLink href="/features/spots/admin" variant="secondary"><Plus className="h-4 w-4" aria-hidden="true" /> Add a spot</ButtonLink></div>
        {error && <div className="mt-6 rounded-xl border border-danger-100 bg-danger-50 px-4 py-3 text-sm text-danger-700" role="alert">{error}</div>}
        <div className="mt-8 grid gap-4 sm:grid-cols-3"><Card className="p-5"><div className="flex items-center justify-between"><p className="text-sm text-ink-muted">My spots</p><Store className="h-5 w-5 text-brand-600" aria-hidden="true" /></div><p className="mt-3 text-3xl font-bold text-ink">{spots.length}</p></Card><Card className="p-5"><div className="flex items-center justify-between"><p className="text-sm text-ink-muted">Booking requests</p><CalendarDays className="h-5 w-5 text-brand-600" aria-hidden="true" /></div><p className="mt-3 text-3xl font-bold text-ink">{bookings.length}</p></Card><Card className="p-5"><div className="flex items-center justify-between"><p className="text-sm text-ink-muted">Pending review</p><span className="h-2.5 w-2.5 rounded-full bg-sun-400" aria-hidden="true" /></div><p className="mt-3 text-3xl font-bold text-ink">{spots.filter((spot) => spot.status === "pending").length}</p></Card></div>
        <div className="mt-10 border-b border-border"><div className="flex gap-6" role="tablist" aria-label="Partner workspace sections"><button type="button" role="tab" aria-selected={activeTab === "spots"} onClick={() => setActiveTab("spots")} className={`border-b-2 px-1 pb-3 text-sm font-semibold ${activeTab === "spots" ? "border-brand-600 text-brand-700" : "border-transparent text-ink-muted hover:text-ink"}`}>My spots</button><button type="button" role="tab" aria-selected={activeTab === "bookings"} onClick={() => setActiveTab("bookings")} className={`border-b-2 px-1 pb-3 text-sm font-semibold ${activeTab === "bookings" ? "border-brand-600 text-brand-700" : "border-transparent text-ink-muted hover:text-ink"}`}>Booking requests</button></div></div>

        {activeTab === "spots" ? <section className="mt-8" aria-labelledby="spots-title"><div className="flex items-end justify-between"><div><p className="text-sm font-bold uppercase tracking-[0.15em] text-brand-600">Your listings</p><h2 id="spots-title" className="mt-2 text-2xl font-bold text-ink">My spots</h2></div></div>{spots.length === 0 ? <div className="mt-6"><EmptyState title="No spots yet" description="Add your first destination listing to begin building your presence." action={<ButtonLink href="/features/spots/admin">Create a spot</ButtonLink>} icon={<Store className="h-8 w-8" aria-hidden="true" />} /></div> : <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{spots.map((spot) => <Card key={spot._id} className="overflow-hidden"><ImageWithFallback src={spot.images?.[0]} alt={spot.title} className="h-48 w-full" /><div className="p-5"><div className="flex items-start justify-between gap-3"><h3 className="text-lg font-bold text-ink">{spot.title}</h3><StatusBadge status={spot.status} /></div><p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted"><MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />{spot.location}</p><div className="mt-3 flex flex-wrap gap-2"><Badge tone="brand">{spot.category}</Badge><Badge tone={spot.isActive ? "success" : "danger"}>{spot.isActive ? "Active" : "Disabled"}</Badge></div><p className="mt-4 line-clamp-2 text-sm leading-6 text-ink-muted">{spot.description}</p><p className="mt-4 text-lg font-bold text-brand-700">₱{spot.price.toLocaleString()}</p><div className="mt-5 grid grid-cols-3 gap-2"><Link href={`/features/spots/user/check-spot/${spot._id}`} className="flex min-h-10 items-center justify-center rounded-lg bg-surface-muted text-xs font-semibold text-ink hover:bg-brand-50"><Eye className="mr-1 h-3.5 w-3.5" aria-hidden="true" />View</Link><Link href={`/features/spots/admin/edit/${spot._id}`} className="flex min-h-10 items-center justify-center rounded-lg bg-surface-muted text-xs font-semibold text-ink hover:bg-brand-50"><Edit3 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />Edit</Link><Button variant={spot.isActive ? "danger" : "outline"} size="sm" onClick={() => setToggleTarget(spot)} disabled={spot.status !== "approved"}><Power className="h-3.5 w-3.5" aria-hidden="true" />{spot.isActive ? "Off" : "On"}</Button></div></div></Card>)}</div>}</section> : <section className="mt-8" aria-labelledby="bookings-title"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[0.15em] text-brand-600">Traveler activity</p><h2 id="bookings-title" className="mt-2 text-2xl font-bold text-ink">Booking requests</h2></div><label className="text-sm text-ink-muted">Sort by<select value={bookingSort} onChange={(event) => setBookingSort(event.target.value)} className="ml-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="status">Status</option></select></label></div>{sortedBookings.length === 0 ? <div className="mt-6"><EmptyState title="No booking requests" description="New applications for your approved spots will appear here." icon={<CalendarDays className="h-8 w-8" aria-hidden="true" />} /></div> : <Card className="mt-6 overflow-hidden"><div className="overflow-x-auto"><table className="min-w-[760px] w-full text-left text-sm"><thead className="bg-surface-muted text-xs uppercase tracking-wider text-ink-muted"><tr><th className="px-5 py-4 font-semibold">Traveler</th><th className="px-5 py-4 font-semibold">Spot</th><th className="px-5 py-4 font-semibold">Applied</th><th className="px-5 py-4 font-semibold">Status</th><th className="px-5 py-4 font-semibold">Update</th></tr></thead><tbody className="divide-y divide-border">{sortedBookings.map((booking) => <tr key={booking._id} className="align-top"><td className="px-5 py-4"><p className="font-semibold text-ink">{booking.userId?.name || "Traveler"}</p><p className="mt-1 text-xs text-ink-muted">{booking.userId?.email || "—"}</p></td><td className="px-5 py-4"><p className="font-semibold text-ink">{booking.spotId?.title || "Unavailable"}</p><p className="mt-1 text-xs text-ink-muted">{booking.spotId?.location || "—"}</p></td><td className="px-5 py-4 text-ink-muted">{new Date(booking.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><StatusBadge status={booking.status} /></td><td className="px-5 py-4"><Select aria-label={`Update status for ${booking.userId?.name || "booking"}`} value={booking.status} onChange={(event) => updateBookingStatus(booking._id, event.target.value as Booking["status"])} className="min-h-9 w-36 py-1.5 text-xs"><option value="pending">Pending</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option><option value="completed">Completed</option></Select></td></tr>)}</tbody></table></div></Card>}</section>}
      </div>
      <ConfirmDialog open={Boolean(toggleTarget)} title={`${toggleTarget?.isActive ? "Disable" : "Enable"} this spot?`} description={toggleTarget?.isActive ? "Travelers will no longer see this spot as available." : "This spot will become visible to travelers again."} confirmLabel={toggleTarget?.isActive ? "Disable spot" : "Enable spot"} destructive={Boolean(toggleTarget?.isActive)} onCancel={() => setToggleTarget(null)} onConfirm={toggleSpot} />
    </main>
  );
}
