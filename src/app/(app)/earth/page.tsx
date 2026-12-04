"use client";
import dynamic from "next/dynamic";
import { PageHeader } from "@/components/ui";
import { useT } from "@/components/Prefs";

// three.js needs the browser (WebGL), so the globe is never rendered on the server
const EarthExplorer = dynamic(() => import("@/components/earth/EarthExplorer"), {
  ssr: false,
  loading: () => <div className="h-[calc(100dvh-10.5rem)] min-h-[540px] animate-pulse rounded-2xl border border-border bg-[#02040a]" />,
});

export default function EarthPage() {
  const t = useT();
  return (
    <div>
      <PageHeader
        title={t("Earth info", "पृथ्वी जानकारी")}
        subtitle={t(
          "Explore the world in 3D: every country, state / province and major city. Click any place for facts, a Wikipedia summary and neighbouring places.",
          "दुनिया को 3D में देखें: हर देश, राज्य / प्रांत और बड़े शहर। किसी भी जगह पर क्लिक करें और उसकी जानकारी, विकिपीडिया सारांश और आस-पास की जगहें देखें।",
        )}
      />
      <EarthExplorer />
    </div>
  );
}
