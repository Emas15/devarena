import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth/session";
import { isDemoMode } from "@/lib/demo/mode";
import { Suspense } from "react";
import AppLoading from "./loading";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Skip extra profile round-trip here — it was blocking every navigation.
  const { user } = await requireUser();
  const fallbackName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Learner";

  return (
    <AppShell userName={fallbackName} demoMode={isDemoMode()}>
      <Suspense fallback={<AppLoading />}>{children}</Suspense>
    </AppShell>
  );
}
