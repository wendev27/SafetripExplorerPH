"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Award, CalendarDays, MapPin, MessageSquare, Star, X } from "lucide-react";
import { useApiToast } from "@/hooks/use-api-toast";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

interface Application {
  _id: string;
  status: "pending" | "accepted" | "rejected" | "completed";
  createdAt: string;
  spotId: { _id: string; title: string; location: string; category: string; price: number; images: string[] } | null;
}

interface Review {
  _id: string;
  bookingId?: string | { _id?: string };
  rating: number;
  comment: string;
  createdAt: string;
}

interface LoyaltyData {
  points: number;
  userId: string;
}

function hasBookingReview(reviews: Review[], bookingId: string) {
  return reviews.some((review) => typeof review.bookingId === "string" ? review.bookingId === bookingId : review.bookingId?._id === bookingId);
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { apiCall } = useApiToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loyaltyData, setLoyaltyData] = useState<LoyaltyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Application | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/login");
      return;
    }
    if (status !== "authenticated") return;

    let active = true;
    async function loadDashboard() {
      setLoading(true);
      try {
        const [applicationsResponse, reviewsResponse, loyaltyResponse] = await Promise.all([
          fetch("/api/user/me"),
          fetch("/api/user/reviews"),
          fetch("/api/user/loyalty"),
        ]);
        const applicationsPayload = await applicationsResponse.json();
        const reviewsPayload = await reviewsResponse.json();
        const loyaltyPayload = await loyaltyResponse.json();
        if (!applicationsResponse.ok || !applicationsPayload.success) throw new Error("Unable to load your applications.");
        if (active) {
          setApplications(applicationsPayload.data || []);
          setReviews(reviewsPayload.success ? reviewsPayload.data || [] : []);
          setLoyaltyData(loyaltyPayload.success ? loyaltyPayload.data : null);
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load your dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => { active = false; };
  }, [router, status]);

  const openReview = (application: Application) => {
    setReviewRating(5);
    setReviewComment("");
    setSelectedBooking(application);
  };

  const submitReview = async () => {
    if (!selectedBooking || !reviewComment.trim()) return;
    setSubmittingReview(true);
    const result = await apiCall(
      async () => {
        const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId: selectedBooking._id, rating: reviewRating, comment: reviewComment.trim() }) });
        const payload = await response.json();
        if (!response.ok || !payload.success) throw new Error(payload.message || "Unable to submit review.");
        return payload;
      },
      { successMessage: "Review submitted. You earned a loyalty point.", errorMessage: "Unable to submit your review." },
    );
    if (!result) {
      setSubmittingReview(false);
      return;
    }
    setSubmittingReview(false);
    setSelectedBooking(null);
    setReviews((current) => [...current, { _id: `pending-${selectedBooking._id}`, bookingId: selectedBooking._id, rating: reviewRating, comment: reviewComment.trim(), createdAt: new Date().toISOString() }]);
    setLoyaltyData((current) => current ? { ...current, points: current.points + 1 } : current);
  };

  if (status === "loading" || loading) return <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><Skeleton className="h-12 w-72" /><Skeleton className="mt-8 h-32 w-full" /><Skeleton className="mt-8 h-96 w-full" /></main>;

  return (
    <main className="bg-surface-muted">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Traveler dashboard</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Welcome back, {session?.user?.name || "traveler"}.</h1><p className="mt-3 text-ink-muted">Keep track of your applications, reviews, and rewards.</p></div><ButtonLink href="/#gallery" variant="secondary">Explore destinations</ButtonLink></div>
        {error && <div className="mt-6 rounded-xl border border-danger-100 bg-danger-50 px-4 py-3 text-sm text-danger-700" role="alert">{error}</div>}
        <Card className="mt-8 overflow-hidden border-0 bg-brand-900 text-white"><div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"><div className="flex items-center gap-4"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sun-400 text-brand-950"><Award className="h-6 w-6" aria-hidden="true" /></div><div><p className="text-lg font-bold">Loyalty points</p><p className="mt-1 text-sm text-white/70">Earn points through eligible completed-booking reviews.</p></div></div><div className="sm:text-right"><p className="text-4xl font-bold text-sun-300">{loyaltyData?.points ?? 0}</p><p className="text-sm text-white/60">Total points</p></div></div></Card>
        <section className="mt-12" aria-labelledby="applications-title"><div className="flex items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-600">Your activity</p><h2 id="applications-title" className="mt-2 text-2xl font-bold text-ink">My applications</h2></div><span className="text-sm text-ink-muted">{applications.length} total</span></div>
          <div className="mt-6">{applications.length === 0 ? <EmptyState title="No applications yet" description="Start exploring destinations and apply when you find a place that feels right." action={<ButtonLink href="/#gallery">Browse destinations</ButtonLink>} icon={<MapPin className="h-8 w-8" aria-hidden="true" />} /> : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{applications.map((application) => { const spot = application.spotId; if (!spot) return null; const reviewed = hasBookingReview(reviews, application._id); return <Card key={application._id} className="overflow-hidden"><ImageWithFallback src={spot.images?.[0]} alt={spot.title} className="h-48 w-full" /><div className="p-5"><div className="flex items-start justify-between gap-3"><h3 className="text-lg font-bold text-ink">{spot.title}</h3><StatusBadge status={application.status} /></div><p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted"><MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />{spot.location || "Location unavailable"}</p><div className="mt-3 flex items-center justify-between"><Badge tone="brand">{spot.category || "Destination"}</Badge><span className="font-bold text-brand-700">₱{spot.price?.toLocaleString() ?? "—"}</span></div><p className="mt-4 flex items-center gap-1.5 text-xs text-ink-muted"><CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Applied {new Date(application.createdAt).toLocaleDateString()}</p><div className="mt-5 space-y-2"><Link href={`/features/spots/user/check-spot/${spot._id}`} className="flex min-h-10 items-center justify-center rounded-xl bg-brand-700 px-3 text-sm font-semibold text-white hover:bg-brand-800">View details</Link>{application.status === "completed" && !reviewed && <Button variant="outline" className="w-full" onClick={() => openReview(application)}><MessageSquare className="h-4 w-4" aria-hidden="true" /> Write a review</Button>}{application.status === "completed" && reviewed && <p className="flex items-center justify-center gap-2 rounded-xl bg-success-50 py-2.5 text-sm font-semibold text-success-700"><CheckIcon /> Review submitted</p>}</div></div></Card>; })}</div>}</div>
        </section>
      </div>

      {selectedBooking?.spotId && <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" role="presentation" onMouseDown={() => !submittingReview && setSelectedBooking(null)}><div role="dialog" aria-modal="true" aria-labelledby="review-dialog-title" className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-modal" onMouseDown={(event) => event.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-brand-600">Share your experience</p><h2 id="review-dialog-title" className="mt-1 text-xl font-bold text-ink">Review {selectedBooking.spotId.title}</h2></div><button type="button" onClick={() => setSelectedBooking(null)} aria-label="Close review dialog" className="rounded-lg p-2 text-ink-muted hover:bg-surface-muted"><X className="h-5 w-5" aria-hidden="true" /></button></div><div className="mt-6"><p className="text-sm font-semibold text-ink">Rating</p><div className="mt-2 flex gap-1">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" onClick={() => setReviewRating(star)} className="rounded-lg p-1 focus-visible:ring-2 focus-visible:ring-brand-500" aria-label={`Rate ${star} out of 5`} aria-pressed={reviewRating === star}><Star className={`h-7 w-7 ${star <= reviewRating ? "fill-sun-400 text-sun-500" : "text-border"}`} aria-hidden="true" /></button>)}</div><p className="mt-1 text-xs text-ink-muted">{reviewRating} out of 5 stars</p><label htmlFor="review-comment" className="mt-5 block text-sm font-semibold text-ink">Your review</label><Textarea id="review-comment" value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} placeholder="Tell other travelers about your experience" maxLength={500} rows={5} className="mt-1.5" /><p className="mt-1 text-xs text-ink-muted">{reviewComment.length}/500 characters</p><div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button variant="ghost" onClick={() => setSelectedBooking(null)} disabled={submittingReview}>Cancel</Button><Button onClick={submitReview} disabled={submittingReview || !reviewComment.trim()}>{submittingReview ? "Submitting..." : "Submit review"}</Button></div></div></div></div>}
    </main>
  );
}

function CheckIcon() {
  return <span aria-hidden="true">✓</span>;
}
