"use client";

import { useSession } from "next-auth/react";
import { ArrowRight, Mail, ShieldCheck, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  if (status === "loading") return <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><Skeleton className="h-80 w-full" /></main>;

  return <main className="bg-surface-muted"><div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Your account</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">Profile settings</h1><p className="mt-3 text-ink-muted">Review your account details and keep your traveler profile up to date.</p><Card className="mt-8 overflow-hidden"><div className="bg-brand-900 p-6 text-white sm:p-8"><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sun-400 text-brand-950"><UserRound className="h-8 w-8" aria-hidden="true" /></div><h2 className="mt-5 text-2xl font-bold">{session?.user?.name || "Traveler"}</h2><p className="mt-1 text-sm text-white/70">Traveler account</p></div><div className="space-y-5 p-6 sm:p-8"><div className="flex items-start gap-3"><Mail className="mt-0.5 h-5 w-5 text-brand-600" aria-hidden="true" /><div><p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Email address</p><p className="mt-1 text-sm font-semibold text-ink">{session?.user?.email || "Not available"}</p></div></div><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 text-brand-600" aria-hidden="true" /><div><p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Account role</p><p className="mt-1 text-sm font-semibold capitalize text-ink">{session?.user?.userRole || "user"}</p></div></div><div className="border-t border-border pt-6"><ButtonLink href="/features/profile/user/update" size="lg">Update account <ArrowRight className="h-4 w-4" aria-hidden="true" /></ButtonLink></div></div></Card></div></main>;
}
