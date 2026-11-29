"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getSession, signIn, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useApiToast } from "@/hooks/use-api-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type LoginInputs = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { apiCall } = useApiToast();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState } = useForm<LoginInputs>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  });

  useEffect(() => {
    if (session?.user) router.replace("/");
  }, [router, session]);

  const onSubmit = async (data: LoginInputs) => {
    await apiCall(
      async () => {
        const result = await signIn("credentials", { ...data, redirect: false });
        if (result?.error) throw new Error("Invalid email or password.");

        const currentSession = await getSession();
        if (currentSession?.user?.userRole === "superadmin") router.push("/features/dashboard/sadmin");
        else if (currentSession?.user?.userRole === "admin") router.push("/features/dashboard/admin");
        else router.push("/");
        return currentSession;
      },
      {
        successMessage: "Welcome back. Redirecting you now...",
        errorMessage: "Invalid email or password.",
      },
    );
  };

  return (
    <main className="grid min-h-[calc(100vh-4rem)] place-items-center bg-surface-muted px-4 py-12 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border bg-surface shadow-modal lg:grid-cols-[0.9fr_1.1fr]">
        <div className="hidden bg-brand-950 p-10 text-white lg:block">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-sun-300">Welcome back</p>
          <h1 className="mt-5 text-4xl font-bold tracking-tight">Keep your next escape close.</h1>
          <p className="mt-5 leading-7 text-white/70">Sign in to manage applications, save your planning momentum, and keep exploring destinations across the Philippines.</p>
          <div className="mt-12 rounded-2xl border border-white/15 bg-white/10 p-5 text-sm text-white/75">
            <LockKeyhole className="h-5 w-5 text-sun-300" aria-hidden="true" />
            <p className="mt-4 leading-6">Your account keeps trip applications and personal details in one place.</p>
          </div>
        </div>
        <Card className="rounded-none border-0 p-6 shadow-none sm:p-10">
          <div className="mx-auto max-w-md">
            <p className="text-sm font-semibold text-brand-600">SafeTrip Explorer PH</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink">Sign in to your account</h2>
            <p className="mt-3 text-sm leading-6 text-ink-muted">Continue planning your next Philippine adventure.</p>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
              <div>
                <Field label="Email address" htmlFor="email" error={formState.errors.email?.message} required />
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  <Input id="email" type="email" autoComplete="email" className="pl-10" aria-invalid={Boolean(formState.errors.email)} aria-describedby={formState.errors.email ? "email-error" : undefined} {...register("email")} />
                </div>
              </div>
              <div>
                <Field label="Password" htmlFor="password" error={formState.errors.password?.message} required />
                <div className="relative mt-1.5">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  <Input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" className="pl-10 pr-12" aria-invalid={Boolean(formState.errors.password)} aria-describedby={formState.errors.password ? "password-error" : undefined} {...register("password")} />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-2 rounded-lg p-2 text-ink-muted hover:bg-surface-muted hover:text-ink" aria-label={showPassword ? "Hide password" : "Show password"}>
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full" size="lg" disabled={formState.isSubmitting}>
                {formState.isSubmitting ? "Signing in..." : "Sign in"}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-ink-muted">New to SafeTrip? <Link href="/auth/register" className="font-semibold text-brand-700 hover:underline">Create an account</Link></p>
          </div>
        </Card>
      </div>
    </main>
  );
}
