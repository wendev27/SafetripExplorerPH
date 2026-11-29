"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useApiToast } from "@/hooks/use-api-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";

const signupSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    email: z.string().email("Enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Password must be at least 8 characters."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type SignupInputs = z.infer<typeof signupSchema>;

export default function RegisterPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { apiCall } = useApiToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register, handleSubmit, formState } = useForm<SignupInputs>({
    resolver: zodResolver(signupSchema),
    mode: "onBlur",
  });

  useEffect(() => {
    if (session?.user) router.replace("/");
  }, [router, session]);

  const onSubmit = async (data: SignupInputs) => {
    await apiCall(
      () => axios.post("/api/auth/signup", { name: data.name, email: data.email, password: data.password }),
      {
        successMessage: "Account created. Redirecting you to sign in...",
        errorMessage: "Unable to create your account. Please try again.",
        onSuccess: () => setTimeout(() => router.push("/auth/login"), 900),
      },
    );
  };

  return (
    <main className="grid min-h-[calc(100vh-4rem)] place-items-center bg-surface-muted px-4 py-12 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border bg-surface shadow-modal lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="order-2 rounded-none border-0 p-6 shadow-none sm:p-10 lg:order-1">
          <div className="mx-auto max-w-md">
            <p className="text-sm font-semibold text-brand-600">Begin your journey</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Create your SafeTrip account</h1>
            <p className="mt-3 text-sm leading-6 text-ink-muted">Save time on applications and keep your travel planning in one place.</p>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
              <div>
                <Field label="Full name" htmlFor="name" error={formState.errors.name?.message} required />
                <div className="relative mt-1.5">
                  <UserRound className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  <Input id="name" type="text" autoComplete="name" className="pl-10" aria-invalid={Boolean(formState.errors.name)} {...register("name")} />
                </div>
              </div>
              <div>
                <Field label="Email address" htmlFor="email" error={formState.errors.email?.message} required />
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  <Input id="email" type="email" autoComplete="email" className="pl-10" aria-invalid={Boolean(formState.errors.email)} {...register("email")} />
                </div>
              </div>
              <div>
                <Field label="Password" htmlFor="password" hint="Use at least 8 characters." error={formState.errors.password?.message} required />
                <div className="relative mt-1.5">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  <Input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" className="pl-10 pr-12" aria-invalid={Boolean(formState.errors.password)} {...register("password")} />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-2 rounded-lg p-2 text-ink-muted hover:bg-surface-muted hover:text-ink" aria-label={showPassword ? "Hide password" : "Show password"}>
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>
              <div>
                <Field label="Confirm password" htmlFor="confirmPassword" error={formState.errors.confirmPassword?.message} required />
                <div className="relative mt-1.5">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  <Input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" className="pl-10 pr-12" aria-invalid={Boolean(formState.errors.confirmPassword)} {...register("confirmPassword")} />
                  <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} className="absolute right-2 top-2 rounded-lg p-2 text-ink-muted hover:bg-surface-muted hover:text-ink" aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}>
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full" size="lg" disabled={formState.isSubmitting}>
                {formState.isSubmitting ? "Creating account..." : "Create account"}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-ink-muted">Already have an account? <Link href="/auth/login" className="font-semibold text-brand-700 hover:underline">Sign in</Link></p>
          </div>
        </Card>
        <div className="order-1 bg-brand-900 p-8 text-white sm:p-10 lg:order-2">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-sun-300">Travel with intention</p>
          <h2 className="mt-5 text-4xl font-bold tracking-tight">More discovery. Less guesswork.</h2>
          <p className="mt-5 leading-7 text-white/70">Create an account to follow your applications, review completed experiences, and make the most of your planning journey.</p>
          <div className="mt-10 space-y-4 text-sm text-white/80">
            <p className="rounded-2xl border border-white/15 bg-white/10 p-4">Explore destinations with the details that matter.</p>
            <p className="rounded-2xl border border-white/15 bg-white/10 p-4">Keep your applications and reviews organized.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
