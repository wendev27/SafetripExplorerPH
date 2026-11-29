"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { Input } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

interface Spot { _id: string; title: string; description: string; location: string; category: string; price: number; images: string[]; }

export default function UserSpotsPage() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/shared/spots")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to load destinations.");
        if (active) setSpots(payload.data || []);
      })
      .catch((loadError) => { if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load destinations."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => { const value = query.trim().toLowerCase(); return spots.filter((spot) => !value || `${spot.title} ${spot.location} ${spot.description}`.toLowerCase().includes(value)); }, [query, spots]);

  return <main className="bg-surface-muted"><div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Destination guide</p><div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Explore Philippine spots</h1><p className="mt-3 text-ink-muted">Browse the same approved destination list used across the public experience.</p></div><label className="relative block w-full sm:max-w-xs"><span className="sr-only">Search destinations</span><Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-subtle" aria-hidden="true" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search destinations" className="pl-10" /></label></div>{loading ? <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-96" />)}</div> : error ? <div className="mt-8"><EmptyState title="Destinations unavailable" description={error} action={<ButtonLink href="/features/spots/user">Try again</ButtonLink>} /></div> : filtered.length === 0 ? <div className="mt-8"><EmptyState title="No matching destinations" description="Try a different search term." /></div> : <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((spot) => <Card key={spot._id} className="overflow-hidden"><ImageWithFallback src={spot.images?.[0]} alt={spot.title} className="h-52 w-full" /><div className="p-5"><div className="flex items-start justify-between gap-3"><h2 className="text-xl font-bold text-ink">{spot.title}</h2><Badge tone="brand">{spot.category}</Badge></div><p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted"><MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />{spot.location}</p><p className="mt-4 line-clamp-3 text-sm leading-6 text-ink-muted">{spot.description}</p><div className="mt-5 flex items-center justify-between"><span className="font-bold text-brand-700">₱{spot.price?.toLocaleString() ?? "—"}</span><ButtonLink href={`/features/spots/user/check-spot/${spot._id}`} size="sm">View details</ButtonLink></div></div></Card>)}</div>}</div></main>;
}
