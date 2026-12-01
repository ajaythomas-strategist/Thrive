"use client";

import dynamic from "next/dynamic";
import { LoadingState } from "@/components/ui/StateCards";

export const LandingBuilderLoader = dynamic(
  () => import("@/components/landing/LandingBuilderClient").then((m) => m.LandingBuilderClient),
  {
    ssr: false,
    loading: () => <LoadingState label="Loading HTML Landing Page Builder..." />,
  }
);
