"use client";

import dynamic from "next/dynamic";
import { LoadingState } from "@/components/ui/StateCards";

export const PosterStudioLoader = dynamic(
  () => import("@/components/studio/PosterStudioClient").then((m) => m.PosterStudioClient),
  {
    ssr: false,
    loading: () => <LoadingState label="Loading Poster Studio canvas..." />,
  }
);
