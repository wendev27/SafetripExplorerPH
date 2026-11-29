"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";

const accountSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Enter a valid email address."),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
  confirmPassword: z.string().optional(),
}).refine((data) => !data.newPassword || data.newPassword === data.confirmPassword, { message: "Passwords do not match.", path: ["confirmPassword"] });

type AccountInputs = z.infer<typeof accountSchema>;

export default function AccountPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { addToast } = useToast();
  const { register, handleSubmit, reset, formState } = useForm<AccountInputs>({ resolver: zodResolver(accountSchema), defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" } });

  useEffect(() => {
    if (session?.user) reset({ name: session.user.name || "", email: session.user.email || "", currentPassword: "", newPassword: "", confirmPassword: "" });
  }, [reset, session]);

  const onSubmit = async () => {
    addToast({ type: "info", message: "Profile updates are not connected yet because /api/user/account-update is not implemented." });
  };

  return <main className="bg-surface-muted"><div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"><button type="button" onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-ink-muted hover:bg-surface hover:text-ink"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to profile</button><div className="mt-7"><p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600">Account settings</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">Update your details</h1><p className="mt-3 text-ink-muted">The form is ready for the account-update service. Your current account API does not expose that write operation yet.</p></div><div className="mt-6 rounded-xl border border-warning-50 bg-warning-50 px-4 py-3 text-sm leading-6 text-warning-800" role="status">Changes cannot be saved until the backend provides a supported account update endpoint.</div><Card className="mt-6 p-6 sm:p-8"><form onSubmit={handleSubmit(onSubmit)} className="space-y-6"><div><Field label="Full name" htmlFor="name" error={formState.errors.name?.message} required /><Input id="name" className="mt-1.5" {...register("name")} /></div><div><Field label="Email address" htmlFor="email" error={formState.errors.email?.message} required /><Input id="email" type="email" className="mt-1.5" {...register("email")} /></div><div className="border-t border-border pt-6"><div className="flex items-center gap-2"><LockKeyhole className="h-5 w-5 text-brand-600" aria-hidden="true" /><h2 className="font-bold text-ink">Change password</h2></div><p className="mt-2 text-sm text-ink-muted">Optional fields for the future account-update workflow.</p><div className="mt-5 space-y-4"><div><Field label="Current password" htmlFor="currentPassword" /><Input id="currentPassword" type="password" autoComplete="current-password" className="mt-1.5" {...register("currentPassword")} /></div><div><Field label="New password" htmlFor="newPassword" /><Input id="newPassword" type="password" autoComplete="new-password" className="mt-1.5" {...register("newPassword")} /></div><div><Field label="Confirm new password" htmlFor="confirmPassword" error={formState.errors.confirmPassword?.message} /><Input id="confirmPassword" type="password" autoComplete="new-password" className="mt-1.5" {...register("confirmPassword")} /></div></div></div><div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end"><Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button><Button type="submit" disabled={formState.isSubmitting}>Save changes</Button></div></form></Card></div></main>;
}
