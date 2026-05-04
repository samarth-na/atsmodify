"use client";

import Link from "next/link";
import { Mail, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function MagicLinkSentPage() {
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
            <p className="text-muted-foreground text-sm">Magic link sent</p>
            <h2 className="font-heading text-2xl font-semibold tracking-tight">
              Check your inbox
            </h2>
            <p className="text-muted-foreground text-sm">
              We sent a magic link to{" "}
              <span className="font-medium text-foreground">
                you@example.com
              </span>
            </p>
          </div>

          <Card className="shadow-none">
            <CardContent className="space-y-5 p-5">
              <div className="flex items-center justify-center">
                <div className="flex size-16 items-center justify-center rounded-full bg-muted">
                  <Mail className="size-8 text-muted-foreground" />
                </div>
              </div>

              <p className="text-center text-muted-foreground text-sm">
                Click the link in the email to sign in. The link expires in 10
                minutes.
              </p>

              <div className="flex flex-col gap-3">
                <Button variant="outline" className="w-full">
                  <a
                    href="https://mail.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center"
                  >
                    Open Gmail
                  </a>
                </Button>

                <Button variant="ghost" className="w-full" disabled>
                  Resend in 0:30
                </Button>
              </div>
            </CardContent>
          </Card>

          <p className="mt-5 text-center text-muted-foreground text-sm">
            Didn&apos;t get it? Check your spam folder, or use a different
            email.
          </p>

          <div className="mt-4 text-center">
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
