"use client";

import { Button, Form, Input, Label, TextField } from "@heroui/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ErrorNote } from "@/components/ui";
import { Wordmark } from "@/components/wordmark";
import { api, ApiError, signIn, signOut, type Staff } from "@/lib/api";

function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const [error, setError] = useState<string | null>(
    params.get("reason") === "not-staff" ? "That account doesn't have access to the admin." : null,
  );
  const [pending, setPending] = useState(false);

  async function submit(form: FormData) {
    setPending(true);
    setError(null);
    try {
      await signIn(String(form.get("email")), String(form.get("password")));
      // A customer account can sign in to Better Auth but is not staff: check before entering.
      await api<Staff>("/admin/me");
      router.replace(next.startsWith("/") ? next : "/");
    } catch (e) {
      if (e instanceof ApiError && e.status === 403) {
        await signOut().catch(() => undefined);
        setError("That account doesn't have access to the admin.");
      } else if (e instanceof ApiError && e.status === 401) {
        setError("Email or password is incorrect.");
      } else {
        setError(e instanceof Error ? e.message : String(e));
      }
      setPending(false);
    }
  }

  return (
    <Form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        void submit(new FormData(e.currentTarget));
      }}
    >
      <TextField name="email" type="email" autoComplete="username" isRequired className="flex flex-col gap-1.5">
        <Label className="text-[12px] font-medium">Email</Label>
        <Input className="h-10" />
      </TextField>
      <TextField name="password" type="password" autoComplete="current-password" isRequired className="flex flex-col gap-1.5">
        <Label className="text-[12px] font-medium">Password</Label>
        <Input className="h-10" />
      </TextField>
      <ErrorNote>{error}</ErrorNote>
      <Button type="submit" variant="primary" className="h-10 w-full" isPending={pending}>
        Sign in
      </Button>
    </Form>
  );
}

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-[360px]">
        <div className="mb-8 flex flex-col items-center gap-3">
          <Wordmark height={18} />
          <p className="eyebrow">Operations</p>
        </div>
        <div className="rounded-md border border-line bg-panel p-7">
          <Suspense>
            <SignInForm />
          </Suspense>
        </div>
        <p className="mt-6 text-center text-xs text-smoke">Staff accounts only. Ask the owner if you need access.</p>
      </div>
    </main>
  );
}
