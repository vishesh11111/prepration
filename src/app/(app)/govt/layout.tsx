import { GovtLangProvider, GovtLangSwitch } from "@/components/govt/GovtLang";

/** Govt exam section: Hinglish by default, with a switch to English / हिंदी on every page. */
export default function GovtLayout({ children }: { children: React.ReactNode }) {
  return (
    <GovtLangProvider>
      <div className="mb-3 flex justify-end print:hidden"><GovtLangSwitch /></div>
      {children}
    </GovtLangProvider>
  );
}
