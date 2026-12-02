import { Button, Description, Form, Input, Label, TextField } from "@heroui/react";

export type AuthMode = "sign-in" | "sign-up";

/**
 * Fields match Better Auth on the API:
 *   sign-up  POST /api/auth/sign-up/email  { name, email, password }  (password ≥ 8)
 *   sign-in  POST /api/auth/sign-in/email  { email, password }
 * Draft only: not wired to the API yet.
 */
export function AuthForm({ mode, dark = false, base }: { mode: AuthMode; dark?: boolean; base: string }) {
  const signUp = mode === "sign-up";
  const muted = dark ? "#ffffff99" : "var(--smoke)";
  const labelColor = dark ? "var(--champagne-light)" : "var(--ink)";
  const inputClass = dark
    ? "h-12 rounded-none border bg-transparent px-4 text-[15px] text-white shadow-none placeholder:text-white/30"
    : "h-12 rounded-none border bg-white px-4 text-[15px] shadow-none";
  const inputStyle = { borderColor: dark ? "#b8935a66" : "var(--ash)" };

  const field = (name: string, label: string, type: string, auto: string, placeholder: string, hint?: string) => (
    <TextField name={name} type={type} autoComplete={auto} isRequired className="flex flex-col gap-2" minLength={type === "password" ? 8 : undefined}>
      <Label className="text-[11px] font-medium tracking-[0.18em] uppercase" style={{ color: labelColor }}>
        {label}
      </Label>
      <Input placeholder={placeholder} className={inputClass} style={inputStyle} />
      {hint && (
        <Description className="text-xs" style={{ color: muted }}>
          {hint}
        </Description>
      )}
    </TextField>
  );

  return (
    <Form className="flex w-full flex-col gap-6">
      {signUp && field("name", "Name", "text", "name", "Your name")}
      {field("email", "Email", "email", "email", "you@example.com")}
      {field(
        "password",
        "Password",
        "password",
        signUp ? "new-password" : "current-password",
        "••••••••",
        signUp ? "At least 8 characters." : undefined,
      )}

      <Button type="submit" className={`btn-brand mt-2 w-full ${dark ? "btn-gold" : "btn-ink"}`}>
        {signUp ? "Create account" : "Sign in"}
      </Button>

      <p className="text-center text-sm" style={{ color: muted }}>
        {signUp ? "Already have an account? " : "New to Aironé? "}
        <a href={`${base}/${signUp ? "sign-in" : "sign-up"}`} className="link-champagne ml-1" style={{ color: dark ? "#ffffffd9" : "var(--ink)" }}>
          {signUp ? "Sign in" : "Create an account"}
        </a>
      </p>
    </Form>
  );
}

export const AUTH_COPY = {
  "sign-in": {
    eyebrow: "Account",
    title: "Welcome back.",
    lede: "Your orders, your refills and the scent the quiz chose for you.",
  },
  "sign-up": {
    eyebrow: "Create an account",
    title: "Keep your scent close.",
    lede: "An account holds your orders, one-tap reorder and your subscription. Checkout never needs one.",
  },
} as const;

export const ACCOUNT_PERKS = [
  "Subscribe & save 20%: refills every 30, 45 or 60 days",
  "Swap, skip or pause a refill from your account",
  "One-tap reorder of anything you have bought",
  "The scent the quiz chose, kept on file",
];

export const GUEST_NOTE = "Bought as a guest? Look up any order with its number and your email.";
