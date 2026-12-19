import type { LandingPayload } from "@lessiap/shared";
import { Intro } from "@/components/three/intro";
import { ChatWidget } from "@/components/chat/chat-widget";
import { WhatsAppFloat } from "@/components/chat/whatsapp-float";
import { FALLBACK_LANDING } from "@/content/fallback";
import { serverPublic } from "@/lib/api/server";
import { SiteHeader } from "@/features/landing/site-header";
import { Hero } from "@/features/landing/hero";
import { TrustMarquee } from "@/features/landing/trust-marquee";
import { HowItWorks } from "@/features/landing/how-it-works";
import { ProblemSolver } from "@/features/landing/problem-solver";
import { ProgramSwitcher } from "@/features/landing/program-switcher";
import { SubtestTable } from "@/features/landing/subtest-table";
import { TrialTeaser } from "@/features/landing/trial-teaser";
import { DrillShowcase } from "@/features/landing/drill-showcase";
import { TutorsHanging } from "@/features/landing/tutors-hanging";
import { TestimonialWall } from "@/features/landing/testimonial-wall";
import { Faq } from "@/features/landing/faq";
import { FinalCta } from "@/features/landing/final-cta";
import { SiteFooter } from "@/features/landing/site-footer";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const data = (await serverPublic<LandingPayload>("/public/landing")) ?? FALLBACK_LANDING;
  return (
    <>
      <Intro />
      <SiteHeader />
      <main id="konten">
        <Hero data={data} />
        <TrustMarquee />
        <HowItWorks />
        <ProblemSolver />
        <ProgramSwitcher packages={data.packages.length ? data.packages : FALLBACK_LANDING.packages} />
        <SubtestTable />
        <TrialTeaser />
        <DrillShowcase />
        <TutorsHanging />
        <TestimonialWall testimonials={data.testimonials.length ? data.testimonials : FALLBACK_LANDING.testimonials} />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <WhatsAppFloat />
      <ChatWidget />
    </>
  );
}
