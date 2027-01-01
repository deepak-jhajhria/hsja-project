"use client";

import { Input } from "@/components/ui";

export function RecruitmentEmailVerification() {
  return (
    <div className="space-y-3 rounded-xl border p-4">
      <div>
        <h3 className="font-semibold">Email address</h3>
        <p className="text-xs text-muted-foreground">Enter a valid email address where HSJA can contact you. Email verification is temporarily disabled.</p>
      </div>
      <label className="block">Email address *
        <Input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="name@example.com" />
      </label>
    </div>
  );
}
