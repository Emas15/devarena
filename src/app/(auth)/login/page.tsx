import { BrandLogo } from "@/components/brand/brand-logo";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[40vh] w-[70vw] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_20%,transparent),transparent_70%)] blur-2xl" />
      </div>
      <div className="w-full max-w-md glass-panel rounded-[var(--radius-panel)] p-8 animate-arena-in">
        <BrandLogo href="/" size="md" animate className="mb-8" />
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
          Use email/password now, or Google once OAuth is enabled.
        </p>
        {params.error ? (
          <p className="mt-4 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-[color:var(--danger)]">
            {params.error === "config"
              ? "Supabase is not configured. Add credentials to .env.local."
              : "Authentication failed. Please try again."}
          </p>
        ) : null}
        <div className="mt-8">
          <LoginForm nextPath={params.next || "/home"} />
        </div>
      </div>
    </div>
  );
}
