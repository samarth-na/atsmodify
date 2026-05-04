"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: authError } = await signUp.email({
      name,
      email,
      password,
    });

    if (authError) {
      setError(authError.message ?? "Something went wrong");
      setLoading(false);
      return;
    }

    router.push("/");
  }

  return (
    <div className="flex min-h-svh w-full">
      <div className="hidden w-[420px] shrink-0 flex-col justify-between border-r bg-muted/30 p-8 lg:flex">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-neutral-800 text-white">
              <span className="text-xs font-bold">A</span>
            </span>
            ATSModify
          </Link>
        </div>

        <div className="space-y-4">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            Tailor your resume. Land the job.
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Paste a job description, get a perfectly optimized resume.
          </p>
        </div>

        <div className="text-muted-foreground text-xs">
          Built with Next.js, Better Auth, and AI.
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium"
            >
              <span className="flex size-7 items-center justify-center rounded-lg bg-neutral-800 text-white">
                <span className="text-xs font-bold">A</span>
              </span>
              ATSModify
            </Link>
          </div>

          <div className="mb-6 space-y-1.5">
            <h2 className="font-heading text-2xl font-semibold tracking-tight">
              Create an account
            </h2>
            <p className="text-muted-foreground text-sm">
              Sign up to get started.
            </p>
          </div>

          <Card className="shadow-none">
            <CardContent className="space-y-5 p-5">
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    nativeInput
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    nativeInput
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Create a password (min. 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    nativeInput
                    required
                    minLength={8}
                  />
                </div>

                {error && (
                  <p className="text-sm text-red-500" role="alert">
                    {error}
                  </p>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating account…" : "Sign up"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <p className="mt-5 text-center text-muted-foreground text-sm">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
