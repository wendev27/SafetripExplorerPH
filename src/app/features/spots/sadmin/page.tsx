"use client";

import { useEffect, useState } from "react";
import { MapPin, Shield } from "lucide-react";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { Skeleton } from "@/components/ui/skeleton";

interface Spot { _id: string; title: string; location: string; category: string; price: number; images: string[]; status: "pending" | "approved" | "rejected"; isActive: boolean; ownerId?: { name?: string }; }

export default function SuperAdminSpotsPage() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/sadmin/spots").then(async (response) => { const payload = await response.json(); if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to load spots."); if (active) setSpots(payload.data || []); }).catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load spots."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return <main className="bg-surface-muted"><div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Operations workspace</p><div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="text-3xl font-bold tracking-tight text-ink">Spot management</h1><p className="mt-3 text-ink-muted">Review the destination catalog and use the dashboard for approval actions.</p></div><ButtonLink href="/features/dashboard/sadmin">Open operations dashboard</ButtonLink></div>{loading ? <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-80" />)}</div> : error ? <div className="mt-8"><EmptyState title="Spots unavailable" description={error} /></div> : spots.length === 0 ? <div className="mt-8"><EmptyState title="No spots found" icon={<Shield className="h-8 w-8" aria-hidden="true" />} /></div> : <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{spots.map((spot) => <Card key={spot._id} className="overflow-hidden"><ImageWithFallback src={spot.images?.[0]} alt={spot.title} className="h-48 w-full" /><div className="p-5"><div className="flex items-start justify-between gap-2"><h2 className="font-bold text-ink">{spot.title}</h2><StatusBadge status={spot.status} /></div><p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted"><MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />{spot.location}</p><div className="mt-3 flex gap-2"><Badge tone="brand">{spot.category}</Badge><Badge tone={spot.isActive ? "success" : "danger"}>{spot.isActive ? "Active" : "Disabled"}</Badge></div><p className="mt-4 text-sm text-ink-muted">Owner: {spot.ownerId?.name || "Partner"}</p><p className="mt-3 font-bold text-brand-700">₱{spot.price?.toLocaleString() ?? "—"}</p></div></Card>)}</div>}</div></main>;
}
