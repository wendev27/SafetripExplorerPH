"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, Check, MapPin, Send, Star } from "lucide-react";
import { useApiToast } from "@/hooks/use-api-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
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
}

interface Review {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userId?: { name?: string } | null;
}

interface ReviewsData {
  reviews: Review[];
  totalReviews: number;
  averageRating: number;
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={`h-4 w-4 ${star <= Math.round(rating) ? "fill-sun-400 text-sun-500" : "text-border"}`} aria-hidden="true" />
      ))}
    </div>
  );
}

export default function SpotPage() {
  const params = useParams<{ id: string }>();
  const spotId = Array.isArray(params.id) ? params.id[0] : params.id;
  const router = useRouter();
  const { data: session } = useSession();
  const { apiCall } = useApiToast();
  const [spot, setSpot] = useState<Spot | null>(null);
  const [reviewsData, setReviewsData] = useState<ReviewsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadPage() {
      setLoading(true);
      setReviewsLoading(true);
      setError(null);
      try {
        const [spotResponse, reviewsResponse] = await Promise.all([
          fetch(`/api/shared/spots?id=${spotId}`),
          fetch(`/api/reviews?spotId=${spotId}`),
        ]);
        const spotPayload = await spotResponse.json();
        const reviewPayload = await reviewsResponse.json();
        if (!spotResponse.ok || !spotPayload.success) throw new Error(spotPayload.message || "Destination not found.");
        if (active) {
          setSpot(spotPayload.data);
          setReviewsData(reviewPayload.success ? reviewPayload.data : null);
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load this destination.");
      } finally {
        if (active) {
          setLoading(false);
          setReviewsLoading(false);
        }
      }
    }
    if (spotId) loadPage();
    return () => {
      active = false;
    };
  }, [spotId]);

  const handleApply = async () => {
    if (!session?.user) {
      router.push("/auth/login");
      return;
    }

    setApplying(true);
    await apiCall(
      async () => {
        const response = await fetch("/api/user/apply-spot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ spotId }),
        });
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to submit application.");
        return payload;
      },
      {
        successMessage: "Application submitted successfully.",
        errorMessage: "Unable to submit your application.",
      },
    );
    setApplying(false);
  };

  if (loading) {
    return <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8"><Skeleton className="h-8 w-24" /><Skeleton className="mt-6 h-72 w-full" /><Skeleton className="mt-6 h-96 w-full" /></main>;
  }

  if (!spot || error) {
    return <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"><EmptyState title="Destination unavailable" description={error || "We could not find this destination."} action={<Button variant="outline" onClick={() => router.back()}>Go back</Button>} /></main>;
  }

  return (
    <main className="bg-surface-muted">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <button type="button" onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-ink-muted hover:bg-surface hover:text-ink"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to destinations</button>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(spot.images?.length ? spot.images : [null, null]).slice(0, 4).map((image, index) => (
                <ImageWithFallback key={`${image}-${index}`} src={image} alt={`${spot.title} view ${index + 1}`} className={`h-64 w-full rounded-2xl ${index === 0 ? "sm:col-span-2 sm:h-80" : "h-48"}`} />
              ))}
            </div>
            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3"><Badge tone="brand">{spot.category || "Destination"}</Badge><span className="inline-flex items-center gap-1.5 text-sm text-ink-muted"><MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" /> {spot.location || "Philippines"}</span></div>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-ink">{spot.title}</h1>
              <p className="mt-5 text-base leading-8 text-ink-muted">{spot.description}</p>
              {spot.amenities?.length > 0 && <div className="mt-7"><h2 className="text-sm font-bold uppercase tracking-[0.14em] text-ink-muted">Good to know</h2><div className="mt-3 flex flex-wrap gap-2">{spot.amenities.map((amenity) => <Badge key={amenity} tone="neutral"><Check className="mr-1 h-3.5 w-3.5 text-brand-600" aria-hidden="true" />{amenity}</Badge>)}</div></div>}
            </div>
          </div>

          <Card className="h-fit lg:sticky lg:top-24">
            <CardHeader>
              <p className="text-sm font-semibold text-ink-muted">Starting from</p>
              <p className="mt-1 text-3xl font-bold text-brand-700">₱{spot.price?.toLocaleString() ?? "—"}</p>
              <p className="mt-1 text-sm text-ink-muted">per application</p>
              <Button type="button" onClick={handleApply} disabled={applying} size="lg" className="mt-6 w-full"><Send className="h-4 w-4" aria-hidden="true" />{applying ? "Submitting..." : session?.user ? "Apply for this spot" : "Sign in to apply"}</Button>
              <p className="mt-3 text-center text-xs leading-5 text-ink-muted">Applications are reviewed through the SafeTrip workflow.</p>
            </CardHeader>
          </Card>
        </div>

        <section className="mt-14" aria-labelledby="reviews-title">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-600">Traveler feedback</p><h2 id="reviews-title" className="mt-2 text-2xl font-bold text-ink">Reviews & ratings</h2></div>{reviewsData && <div className="flex items-center gap-2"><Stars rating={reviewsData.averageRating || 0} /><span className="text-sm text-ink-muted">{reviewsData.averageRating?.toFixed(1) || "0.0"} · {reviewsData.totalReviews || 0} reviews</span></div>}</div>
          <div className="mt-6">
            {reviewsLoading ? <Skeleton className="h-32 w-full" /> : reviewsData?.reviews?.length ? <div className="grid gap-4 md:grid-cols-2">{reviewsData.reviews.map((review) => { const name = review.userId?.name?.trim() || "Anonymous traveler"; return <Card key={review._id} className="p-5"><div className="flex items-start justify-between gap-4"><div><p className="font-semibold text-ink">{name}</p><p className="mt-1 text-xs text-ink-muted">{new Date(review.createdAt).toLocaleDateString()}</p></div><Stars rating={review.rating} /></div><p className="mt-4 text-sm leading-6 text-ink-muted">{review.comment}</p></Card>; })}</div> : <EmptyState title="No reviews yet" description="Be the first traveler to share what you thought after your visit." icon={<Star className="h-8 w-8" aria-hidden="true" />} />}
          </div>
        </section>
      </div>
    </main>
  );
}
