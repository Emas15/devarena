import { BrandLogo } from "@/components/brand/brand-logo";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { requireUser, getProfile } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export const metadata = { title: "Onboarding" };

export default async function OnboardingPage() {
  const { user } = await requireUser();
  const profile = await getProfile(user.id);
  if (profile?.onboarding_completed) redirect("/home");

  return (
    <div className="relative min-h-screen px-4 py-10 md:py-16">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[36vh] w-[70vw] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_70%)] blur-2xl" />
      </div>
      <div className="mx-auto mb-8 max-w-3xl">
        <BrandLogo href={null} size="md" animate />
      </div>
      <OnboardingWizard initialName={profile?.full_name} />
    </div>
  );
}
