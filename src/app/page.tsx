"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowRight,
  Compass,
  MapPin,
  Mountain,
  Search,
  ShieldCheck,
  Star,
  Utensils,
  Waves,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { Input } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

interface Spot {
  _id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  price: number;
  images: string[];
  amenities: string[];
  averageRating?: number;
  totalReviews?: number;
}

const featuredDestinations = [
  {
    title: "Palawan",
    description: "El Nido's limestone cliffs and crystal-clear lagoons.",
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg",
  },
  {
    title: "Boracay",
    description: "White Beach sunsets, calm waters, and island energy.",
    image: "https://upload.wikimedia.org/wikipedia/commons/c/c7/Boracay_White_Beach_Station_2_7_%28Malay%2C_Aklan%3B_04-06-2024%29.jpg",
  },
  {
    title: "Bohol",
    description: "Chocolate Hills, tiny tarsiers, and warm coastal escapes.",
    image: "https://images.unsplash.com/photo-1667823506151-836beb11723d?auto=format&fit=crop&w=1200&q=80",
  },
];

function Rating({ rating, totalReviews }: { rating?: number; totalReviews?: number }) {
  if (!rating || !totalReviews) return null;
  return (
    <div className="flex items-center gap-1.5" aria-label={`${rating.toFixed(1)} out of 5 stars from ${totalReviews} reviews`}>
      <Star className="h-4 w-4 fill-sun-400 text-sun-500" aria-hidden="true" />
      <span className="text-sm font-semibold text-ink">{rating.toFixed(1)}</span>
      <span className="text-xs text-ink-muted">({totalReviews})</span>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    let active = true;

    async function loadSpots() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/shared/spots");
        if (!response.ok) throw new Error("Unable to load destinations.");
        const payload = await response.json();
        if (!payload.success) throw new Error(payload.message || "Unable to load destinations.");

        const spotsList = (payload.data || []) as Spot[];
        const spotsWithReviews = await Promise.all(
          spotsList.map(async (spot) => {
            try {
              const reviewResponse = await fetch(`/api/reviews?spotId=${spot._id}`);
              const reviewPayload = await reviewResponse.json();
              return reviewPayload.success ? { ...spot, ...reviewPayload.data } : spot;
            } catch {
              return spot;
            }
          }),
        );

        if (active) setSpots(spotsWithReviews);
      } catch (loadError) {
        if (active) {
          setSpots([]);
          setError(loadError instanceof Error ? loadError.message : "Unable to load destinations.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSpots();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(spots.map((spot) => spot.category).filter(Boolean))).sort(),
    [spots],
  );

  const filteredSpots = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return spots.filter((spot) => {
      const matchesCategory = category === "all" || spot.category === category;
      const searchable = `${spot.title} ${spot.location} ${spot.description}`.toLowerCase();
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [category, query, spots]);

  const handleApplyClick = (spotId: string) => {
    router.push(session?.user ? `/features/spots/user/check-spot/${spotId}` : "/auth/login");
  };

  return (
    <div className="bg-surface-muted">
      <section className="relative isolate overflow-hidden bg-brand-950 text-white">
        <div className="absolute inset-0 -z-20 overflow-hidden">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/as.jpg"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source src="/welcome.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-brand-950/70" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-950/55 to-brand-950/20" />
        </div>
        <div className="mx-auto grid min-h-[min(44rem,calc(100vh-4rem))] max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <Badge tone="info" className="border border-white/15 bg-white/10 text-white">Your next Philippine escape starts here</Badge>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">Travel deeper. Explore safer.</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              Find memorable places, trusted local experiences, and the practical details you need to plan your Philippine adventure with confidence.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#gallery" variant="secondary" size="lg">Explore destinations <ArrowRight className="h-4 w-4" aria-hidden="true" /></ButtonLink>
              <ButtonLink href="/extra/about" variant="outline" size="lg" className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white">Why SafeTrip?</ButtonLink>
            </div>
            <div className="mt-10 flex flex-wrap gap-5 text-sm text-white/75">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-sun-300" aria-hidden="true" /> Curated destinations</span>
              <span className="inline-flex items-center gap-2"><Compass className="h-4 w-4 text-sun-300" aria-hidden="true" /> Local perspective</span>
            </div>
          </div>
          <div className="hidden justify-end lg:flex">
            <div className="max-w-sm rounded-3xl border border-white/15 bg-white/10 p-6 shadow-modal backdrop-blur-md">
              <p className="text-sm font-semibold text-sun-300">A better way to discover</p>
              <p className="mt-4 text-2xl font-semibold leading-tight">From first search to final sunset, keep your trip planning clear and calm.</p>
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 text-sm text-white/70">
                <span>Explore<br /><strong className="text-white">Islands</strong></span>
                <span>Plan<br /><strong className="text-white">Confidently</strong></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="gallery" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Start with inspiration</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Places worth the journey</h2>
            <p className="mt-4 leading-7 text-ink-muted">A few Philippine favorites to get you dreaming. Search the live destination list below when you are ready to plan.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {featuredDestinations.map((destination) => (
            <Card key={destination.title} className="group relative min-h-80 overflow-hidden border-0 bg-brand-950 shadow-card">
              <ImageWithFallback src={destination.image} alt={`${destination.title} destination`} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-sm font-semibold text-sun-300">Featured destination</p>
                <h3 className="mt-1 text-2xl font-bold">{destination.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/75">{destination.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-white" aria-labelledby="available-spots-title">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Live destination guide</p>
              <h2 id="available-spots-title" className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Find your kind of escape</h2>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row lg:max-w-xl">
              <label className="relative block flex-1">
                <span className="sr-only">Search destinations</span>
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-subtle" aria-hidden="true" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by place or location" className="pl-10" />
              </label>
              <label className="block sm:w-44">
                <span className="sr-only">Filter by category</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)} className="min-h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-ink shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100">
                  <option value="all">All categories</option>
                  {categories.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
            </div>
          </div>

          <div className="mt-10">
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((item) => <Skeleton key={item} className="h-[28rem]" />)}
              </div>
            ) : error ? (
              <EmptyState title="Destinations are taking a moment" description={error} action={<ButtonLink href="/" variant="outline">Try again</ButtonLink>} icon={<Compass className="h-8 w-8" aria-hidden="true" />} />
            ) : filteredSpots.length === 0 ? (
              <EmptyState title="No destinations found" description="Try a different search or clear the category filter." action={<Button variant="outline" onClick={() => { setQuery(""); setCategory("all"); }}>Clear filters</Button>} icon={<Search className="h-8 w-8" aria-hidden="true" />} />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredSpots.map((spot) => (
                  <Card key={spot._id} className="group overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-modal">
                    <ImageWithFallback src={spot.images?.[0]} alt={spot.title} className="h-56 w-full" />
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-xl font-bold text-ink">{spot.title}</h3>
                        {spot.category && <Badge tone="brand">{spot.category}</Badge>}
                      </div>
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted"><MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" /> {spot.location}</p>
                      <p className="mt-4 line-clamp-3 text-sm leading-6 text-ink-muted">{spot.description}</p>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <Rating rating={spot.averageRating} totalReviews={spot.totalReviews} />
                        <span className="text-base font-bold text-brand-700">₱{spot.price?.toLocaleString() ?? "—"}</span>
                      </div>
                      <button type="button" onClick={() => handleApplyClick(spot._id)} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-bold text-white transition hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
                        View destination <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: Waves, title: "Island days", text: "Slow down beside clear water, quiet coves, and unforgettable coastlines." },
            { icon: Utensils, title: "Local flavors", text: "Make room for the dishes, stories, and people that give every place its character." },
            { icon: Mountain, title: "Big landscapes", text: "Trade routine for mountain air, rolling hills, and a fresh perspective." },
          ].map(({ icon: Icon, title, text }) => (
            <Card key={title} className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden="true" /></div>
              <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted">{text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-brand-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-sun-300">Make the next trip count</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Your Philippine story is waiting.</h2>
          </div>
          <ButtonLink href="#gallery" variant="secondary" size="lg">Browse destinations <ArrowRight className="h-4 w-4" aria-hidden="true" /></ButtonLink>
        </div>
      </section>
    </div>
  );
}
