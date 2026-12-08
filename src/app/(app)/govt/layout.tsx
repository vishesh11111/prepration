import { GovtLangProvider } from "@/components/govt/GovtLang";
import { GovtNav } from "@/components/govt/GovtNav";

/** Govt exam section: हिंदी + English by default, one numbered menu and a "what this page is for" line on every page. */
export default function GovtLayout({ children }: { children: React.ReactNode }) {
  return (
    <GovtLangProvider>
      <div className="govt-ui">
        <GovtNav />
        {children}
      </div>
    </GovtLangProvider>
  );
}
