"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  OTPField,
  OTPFieldInput,
  OTPFieldSeparator,
} from "@/components/ui/otp-field";

export default function OtpVerifyPage() {
  const [value, setValue] = useState("");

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
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground text-sm">Enter your code</p>
              <Link
                href="/auth/inset-login"
                className="text-muted-foreground text-sm hover:text-foreground hover:underline"
              >
                Cancel
              </Link>
            </div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight">
              Verify your email
            </h2>
            <p className="text-muted-foreground text-sm">
              We sent a 6-digit code to{" "}
              <span className="font-medium text-foreground">
                you@example.com
              </span>
            </p>
          </div>

          <Card className="shadow-none">
            <CardContent className="space-y-5 p-5">
              <form
                className="space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                }}
              >
                <OTPField
                  value={value}
                  onValueChange={setValue}
                  validationType="numeric"
                  length={6}
                  className="justify-center"
                >
                  <OTPFieldInput />
                  <OTPFieldInput />
                  <OTPFieldInput />
                  <OTPFieldSeparator />
                  <OTPFieldInput />
                  <OTPFieldInput />
                  <OTPFieldInput />
                </OTPField>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">
                    Resend in 0:45
                  </span>
                  <Link
                    href="#"
                    className="text-muted-foreground text-sm hover:text-foreground hover:underline"
                  >
                    Try a different method
                  </Link>
                </div>

                <Button type="submit" className="w-full">
                  Verify
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
