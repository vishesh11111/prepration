"use client";
import Link from "next/link";
import { useApi } from "@/lib/client";
import type { DayResponse } from "@/lib/planTypes";
import { DayView } from "@/components/DayView";
import { StudyTimer } from "@/components/StudyTimer";
import { Card, ErrorText, Loading, PageHeader, minutesLabel } from "@/components/ui";
import { prettyDate } from "@/lib/schedule/dates";
import { ImportantNote, ListenButton } from "@/components/Speak";
import { usePrefs, useT } from "@/components/Prefs";
import { planDaySpeech } from "@/lib/daySpeech";

export default function TodayPage() {
  const { data, error, mutate } = useApi<DayResponse>("/api/plan?view=day");
  const t = useT();
  const { prefs } = usePrefs();
  if (error) return <ErrorText error={error} />;
  if (!data) return <Loading />;
  return (
    <div>
      <PageHeader
        title={t("Today's plan", "आज का प्लान")}
        subtitle={`Timezone ${data.timezone} · start ${data.settings.startTime} · availability ${minutesLabel(data.settings.dailyMinutes)} (240 min mandatory + optional).`}
        actions={<>
          {data.day && <ListenButton variant="solid" label="Listen to today's plan" labelHi="आज का प्लान सुनें" getText={() => planDaySpeech(data.day!, data.doneTaskKeys, prefs.lang)} />}
          {data.next && <Link className="text-sm text-accent underline" href={`/schedule/${data.next}`}>{t("Next study day →", "अगला पढ़ाई का दिन →")}</Link>}
        </>}
      />
      {data.behind > 0 && (
        <Card className="mb-4 border-warn/40">
          <p className="text-sm">
            You are <strong>{minutesLabel(data.behind)}</strong> behind the original plan. Nothing was lost: unfinished work has moved to the next days in prerequisite order.
            The daily mandatory load stays at 4 hours; use optional time (&quot;Get ahead&quot;) to catch up, or the programme extends automatically
            {data.extensionDays > 0 ? ` (currently +${data.extensionDays} extension days)` : ""}.
          </p>
        </Card>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          {data.day ? (
            <DayView day={data.day} editable done={data.doneTaskKeys} onChange={() => mutate()} />
          ) : (
            <Card>
              <p className="text-sm">
                {data.today < data.settings.programStart
                  ? `The programme starts on ${prettyDate(data.settings.programStart)}.`
                  : "Today is not a study day (rest day or marked unavailable)."}{" "}
                {data.next && <Link href={`/schedule/${data.next}`} className="text-accent underline">See the next study day ({prettyDate(data.next)})</Link>}
              </p>
            </Card>
          )}
        </div>
        <div className="space-y-4">
          <StudyTimer />
          <ImportantNote title={t("Important rules", "ज़रूरी नियम")} speakText={t(
            "Daily success means the 240 mandatory minutes. Optional work is never required. Breaks never count as study time. Only today's tasks can be ticked. Missed work moves forward automatically.",
            "रोज़ की सफलता का मतलब है 240 मिनट की ज़रूरी पढ़ाई। Optional काम ज़रूरी नहीं है। ब्रेक पढ़ाई के समय में नहीं गिना जाता। सिर्फ़ आज के काम पर टिक लग सकता है। छूटा हुआ काम अपने-आप अगले दिन चला जाता है।")}>
            <ul className="list-disc space-y-1 pl-4">
              <li>{t("Daily success = the 240 mandatory minutes. Optional work is never required.", "रोज़ की सफलता = 240 मिनट की ज़रूरी पढ़ाई। Optional काम ज़रूरी नहीं।")}</li>
              <li>{t("Breaks are shown separately and never count as study time.", "ब्रेक अलग दिखते हैं और पढ़ाई में नहीं गिने जाते।")}</li>
              <li>{t("Only today's tasks can be ticked. Missed work moves forward automatically.", "सिर्फ़ आज के काम पर टिक लगता है। छूटा काम अपने-आप आगे चला जाता है।")}</li>
              <li>{t("Change availability for a date in", "किसी तारीख के घंटे बदलें:")} <Link className="underline" href="/settings">{t("Settings", "सेटिंग्स")}</Link>.</li>
            </ul>
          </ImportantNote>
        </div>
      </div>
    </div>
  );
}
