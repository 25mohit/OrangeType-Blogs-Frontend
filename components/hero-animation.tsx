"use client";

import publishHeroAnimation from "@/public/lottie/publish-hero.json";
import { LottiePlayer } from "@/components/lottie-player";

export function HeroAnimation() {
  return <LottiePlayer animationData={publishHeroAnimation} className="h-full w-full" />;
}
