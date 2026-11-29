"use client";

import { useSession } from "next-auth/react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function SuperAdminProfilePage() {
  const { data: session } = useSession();
  return <main className="bg-surface-muted"><div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Operations account</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">Your profile</h1><p className="mt-3 text-ink-muted">Account information for the SafeTrip operations workspace.</p><Card className="mt-8 p-6 sm:p-8"><dl className="space-y-5"><div><dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">Name</dt><dd className="mt-1 text-lg font-semibold text-ink">{session?.user?.name || "Not available"}</dd></div><div><dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">Email</dt><dd className="mt-1 text-lg font-semibold text-ink">{session?.user?.email || "Not available"}</dd></div><div><dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">Role</dt><dd className="mt-1 text-lg font-semibold capitalize text-ink">{session?.user?.userRole || "superadmin"}</dd></div></dl><div className="mt-8 border-t border-border pt-6"><ButtonLink href="/features/dashboard/sadmin">Back to dashboard</ButtonLink></div></Card></div></main>;
}
