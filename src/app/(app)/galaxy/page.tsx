"use client";
import dynamic from "next/dynamic";
import { PageHeader } from "@/components/ui";
import { useT } from "@/components/Prefs";

// three.js needs WebGL, so the 3D view only renders in the browser
const SpaceExplorer = dynamic(() => import("@/components/space/SpaceExplorer"), {
  ssr: false,
  loading: () => <div className="h-[calc(100dvh-10.5rem)] min-h-[560px] animate-pulse rounded-2xl border border-border bg-black" />,
});

export default function GalaxyPage() {
  const t = useT();
  return (
    <div>
      <PageHeader
        title={t("Galaxy & planets", "आकाशगंगा और ग्रह")}
        subtitle={t(
          "Fly through the Solar System in 3D — the Sun, every planet, Pluto and the major moons in their real positions today. Compare their true sizes, speed up time, or zoom out to the Milky Way.",
          "3D में सौर मंडल की सैर करें — सूर्य, सभी ग्रह, प्लूटो और प्रमुख उपग्रह आज की असली स्थिति में। उनके असली आकार की तुलना करें, समय तेज़ करें, या आकाशगंगा तक ज़ूम आउट करें।",
        )}
      />
      <SpaceExplorer />
    </div>
  );
}
