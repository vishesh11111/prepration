"use client";
import dynamic from "next/dynamic";
import { PageHeader } from "@/components/ui";
import { useT } from "@/components/Prefs";

// three.js needs WebGL, so the 3D body only renders in the browser
const AnatomyExplorer = dynamic(() => import("@/components/anatomy/AnatomyExplorer"), {
  ssr: false,
  loading: () => <div className="h-[calc(100dvh-10.5rem)] min-h-[520px] animate-pulse rounded-2xl border border-border bg-slate-900/60" />,
});

export default function HumanBodyPage() {
  const t = useT();
  return (
    <div>
      <PageHeader
        title={t("Human body in 3D", "3D में मानव शरीर")}
        subtitle={t(
          "Explore every organ system of the male and female body, follow food and water through the body, and see how pregnancy begins, grows month by month and ends in birth — all in interactive 3D.",
          "पुरुष और महिला शरीर के हर अंग-तंत्र को देखें, भोजन और पानी की शरीर में यात्रा देखें, और समझें कि गर्भ कैसे ठहरता है, महीने-दर-महीने कैसे बढ़ता है और जन्म कैसे होता है — सब इंटरैक्टिव 3D में।",
        )}
      />
      <AnatomyExplorer />
    </div>
  );
}
