"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function LegacySpotDetailsRedirect() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const spotId = Array.isArray(params.id) ? params.id[0] : params.id;

  useEffect(() => {
    if (spotId) router.replace(`/features/spots/user/check-spot/${spotId}`);
  }, [router, spotId]);

  return <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8"><Skeleton className="h-80 w-full" /></main>;
}
