"use client";

import { Button } from "@kairobot/ui/components/button";
import { Field, FieldGroup, FieldLabel } from "@kairobot/ui/components/field";
import { Input } from "@kairobot/ui/components/input";
import { Spinner } from "@kairobot/ui/components/spinner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { KairoBotLogo } from "@/components/shared/kairobot-logo";
import { signUp } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await signUp.email({
        name,
        email,
        password,
      });

      if (res.error) {
        setError(res.error.message || "Failed to create account.");
        return;
      }

      router.push("/workspace");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[360px] rounded-[24px] border border-line bg-control/75 p-7 shadow-[var(--shadow-2xl)] backdrop-blur-md">
      <div className="flex flex-col items-center text-center">
        <KairoBotLogo variant="brand" className="size-14" />
        <h1 className="mt-5 text-[22px] leading-[28px] font-semibold tracking-[-0.01em] text-ink">
          Create your account
        </h1>
        <p className="mt-1.5 text-[13px] leading-[18px] text-ink-tertiary">
          Run a team of AI agents from one workspace.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7">
        {error && (
          <div className="mb-3 rounded-[12px] border border-danger/30 bg-danger/10 px-3 py-2 text-[13px] leading-[18px] text-danger">
            {error}
          </div>
        )}

        <FieldGroup className="gap-3.5">
          <Field>
            <FieldLabel
              htmlFor="name"
              className="text-[13px] font-medium text-ink-secondary"
            >
              Name
            </FieldLabel>
            <Input
              id="name"
              type="text"
              placeholder="Himanshu Soni"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 rounded-[12px] border-line! bg-panel px-3.5 text-[14px]"
              required
            />
          </Field>
          <Field>
            <FieldLabel
              htmlFor="email"
              className="text-[13px] font-medium text-ink-secondary"
            >
              Email
            </FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 rounded-[12px] border-line! bg-panel px-3.5 text-[14px]"
              required
            />
          </Field>
          <Field>
            <FieldLabel
              htmlFor="password"
              className="text-[13px] font-medium text-ink-secondary"
            >
              Password
            </FieldLabel>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 rounded-[12px] border-line! bg-panel px-3.5 text-[14px]"
              required
            />
          </Field>
        </FieldGroup>

        <Button
          type="submit"
          className="mt-5 h-10 w-full rounded-full bg-action text-[14px] font-medium text-action-foreground hover:bg-action/90"
          disabled={isLoading}
        >
          {isLoading && <Spinner data-icon="inline-start" />}
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-ink-tertiary">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-ink underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
