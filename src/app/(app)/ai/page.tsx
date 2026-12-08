"use client";
import { PageHeader } from "@/components/ui";
import { usePrefs, useT } from "@/components/Prefs";
import { AskDrawer } from "@/components/SelectionTools";
import { useAiStarter } from "@/components/AiStarter";

/** The AI teacher as a full page: ask anything, see and continue saved chats (History tab). */
export default function AiPage() {
  const t = useT();
  const { prefs } = usePrefs();
  const opts = useAiStarter();
  return (
    <div className="space-y-3">
      <PageHeader title={t("AI teacher", "AI teacher")} subtitle={t("Ask any doubt — answers in English or हिंदी + English. Every chat is saved in History; open one to continue.", "कोई भी doubt पूछें — जवाब English या हिंदी + English में। हर chat History में save होता है; खोलकर आगे पूछें।")} />
      <AskDrawer key={`${opts.mode}-${opts.subtitle}`} quote="" opts={opts} onClose={() => {}} lang={prefs.lang} embedded />
    </div>
  );
}
