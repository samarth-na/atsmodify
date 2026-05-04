"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="flex min-h-svh w-full">
      {/* Left sidebar / branding */}
      <div className="hidden w-[420px] shrink-0 flex-col justify-between border-r bg-muted/30 p-8 lg:flex">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-neutral-800 text-white">
              <span className="text-xs font-bold">O</span>
            </span>
            Orbit.
          </Link>
        </div>

        <div className="space-y-4">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            The SaaS starter you want and need.
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Auth, billing, emails — the boring week, already wired up.
          </p>
        </div>

        <div className="text-muted-foreground text-xs">
          Built with Next.js, Tailwind, and base-ui.
        </div>
      </div>

      {/* Right content */}
      <div className="flex flex-1 items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium"
            >
              <span className="flex size-7 items-center justify-center rounded-lg bg-neutral-800 text-white">
                <span className="text-xs font-bold">O</span>
              </span>
              Orbit.
            </Link>
          </div>

          <div className="mb-6 space-y-1.5">
            <p className="text-muted-foreground text-sm">Reset your password</p>
            <h2 className="font-heading text-2xl font-semibold tracking-tight">
              {sent ? "Check your inbox" : "Forgot your password?"}
            </h2>
            <p className="text-muted-foreground text-sm">
              {sent
                ? "We sent you a link to reset your password."
                : "Enter your email and we'll send you a link to reset it."}
            </p>
          </div>

          <Card className="shadow-none">
            <CardContent className="space-y-5 p-5">
              {!sent ? (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                >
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

                  <Button type="submit" className="w-full">
                    Send reset link
                  </Button>
                </form>
              ) : (
                <div className="space-y-4">
                  <p className="text-muted-foreground text-sm">
                    If an account exists for{" "}
                    <span className="font-medium text-foreground">
                      {email || "you@example.com"}
                    </span>
                    , you will receive an email with instructions.
                  </p>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setSent(false);
                      setEmail("");
                    }}
                  >
                    Send another link
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-5 text-center">
            <Link
              href="/auth/inset-login"
              className="inline-flex items-center gap-1.5 text-muted-foreground text-sm hover:text-foreground hover:underline"
            >
              <ArrowLeft className="size-4" />
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
