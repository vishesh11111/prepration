/**
 * Germany career & visa reference data.
 *
 * IMPORTANT: Official pages were not machine-readable when this was built (bot protection),
 * so NO thresholds, salaries or legal rules are hard-coded. Each item links to its official
 * source; the student records the date they verified it in the app.
 */
export type OfficialSource = { id: string; title: string; url: string; publisher: string; covers: string };

export const OFFICIAL_SOURCES: OfficialSource[] = [
  { id: "mig-bluecard", title: "EU Blue Card", url: "https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card", publisher: "Federal Government portal (Make it in Germany)", covers: "Eligibility, salary thresholds (updated yearly), IT specialists without degree, required documents" },
  { id: "mig-it", title: "IT specialists (visa)", url: "https://www.make-it-in-germany.com/en/visa-residence/types/it-specialists", publisher: "Make it in Germany", covers: "Residence permit for experienced IT professionals, experience and salary requirements" },
  { id: "mig-skilled", title: "Skilled Immigration Act", url: "https://www.make-it-in-germany.com/en/visa-residence/skilled-immigration-act", publisher: "Make it in Germany", covers: "Overview of skilled worker routes" },
  { id: "mig-chancenkarte", title: "Opportunity Card (Chancenkarte)", url: "https://www.make-it-in-germany.com/en/visa-residence/types/job-search-opportunity-card", publisher: "Make it in Germany", covers: "Job-search entry route, points system" },
  { id: "mig-recognition", title: "Recognition of qualifications", url: "https://www.make-it-in-germany.com/en/visa-residence/procedure/recognition", publisher: "Make it in Germany", covers: "When recognition is needed, procedure" },
  { id: "anabin", title: "anabin database", url: "https://anabin.kmk.org/", publisher: "KMK — Central Office for Foreign Education (ZAB)", covers: "Status of foreign universities (H+) and degree equivalence" },
  { id: "zab", title: "ZAB Statement of Comparability", url: "https://www.kmk.org/zab/central-office-for-foreign-education.html", publisher: "KMK / ZAB", covers: "Individual degree evaluation if not listed in anabin" },
  { id: "aa-india", title: "German Missions in India — visa", url: "https://india.diplo.de/in-en", publisher: "Federal Foreign Office (German Embassy New Delhi)", covers: "Visa application process, appointments, checklists for applicants in India" },
  { id: "arbeitsagentur", title: "Federal Employment Agency job board", url: "https://www.arbeitsagentur.de/jobsuche/", publisher: "Bundesagentur für Arbeit", covers: "Official job search; labour market approval context" },
  { id: "brutto-netto", title: "Gross/net salary calculator (Federal Ministry of Finance)", url: "https://www.bmf-steuerrechner.de/", publisher: "Bundesministerium der Finanzen", covers: "Official income tax calculator to estimate net pay" },
  { id: "entgeltatlas", title: "Entgeltatlas (salary data)", url: "https://web.arbeitsagentur.de/entgeltatlas/", publisher: "Bundesagentur für Arbeit", covers: "Official median salary data by occupation and region" },
];

export const VISA_CHECKLIST: { id: string; group: string; title: string; detail: string; sourceId?: string }[] = [
  { id: "v-route", group: "Eligibility research", title: "Identify suitable residence routes (Blue Card, IT specialist, skilled worker, Opportunity Card)", detail: "Read each official page and note which requirements you meet. Record today's date.", sourceId: "mig-skilled" },
  { id: "v-threshold", group: "Eligibility research", title: "Record the current salary threshold for your route (from the official page)", detail: "Thresholds change every year — copy the figure and the year exactly as stated on the official page.", sourceId: "mig-bluecard" },
  { id: "v-anabin", group: "Degree recognition", title: "Check APS University status in anabin (institution H+?)", detail: "Search the institution and degree. Save a screenshot/PDF.", sourceId: "anabin" },
  { id: "v-zab", group: "Degree recognition", title: "Decide whether a ZAB Statement of Comparability is needed", detail: "Required in some cases; check the official guidance.", sourceId: "zab" },
  { id: "v-passport", group: "Documents", title: "Valid passport (check validity period required by the mission)", detail: "", sourceId: "aa-india" },
  { id: "v-degrees", group: "Documents", title: "Degree certificates and transcripts (MSc, BSc)", detail: "Originals + copies; check translation/attestation requirements.", sourceId: "aa-india" },
  { id: "v-experience", group: "Documents", title: "Experience letters from Suryavanshi Ventures, Recharge Trendd Setter, Beyond Key Systems", detail: "Dates, role, responsibilities on letterhead.", sourceId: "mig-it" },
  { id: "v-cv", group: "Documents", title: "CV (English)", detail: "Generated in CV Generator, reviewed for accuracy." },
  { id: "v-contract", group: "Documents", title: "Signed employment contract or binding job offer", detail: "Required for most work routes.", sourceId: "mig-bluecard" },
  { id: "v-language", group: "Documents", title: "Language certificates (if any)", detail: "English (or other) language certificates if an employer or your visa route asks for them." },
  { id: "v-insurance", group: "Documents", title: "Health insurance proof", detail: "Check what the mission requires at application and at entry.", sourceId: "aa-india" },
  { id: "v-appointment", group: "Application", title: "Book visa appointment (check current waiting times)", detail: "", sourceId: "aa-india" },
  { id: "v-relocation", group: "Relocation", title: "Relocation plan: temporary housing, Anmeldung, bank account, tax ID", detail: "Note: Anmeldung (address registration) after moving; tax ID follows registration." },
  { id: "v-budget", group: "Relocation", title: "Budget for first months (deposit, rent, travel, insurance)", detail: "Use real quotes, not guesses." },
];

export const JOB_STATUSES = ["researching", "preparing", "applied", "recruiter_screen", "technical_interview", "final_interview", "offer", "rejected", "withdrawn"] as const;

export const TARGET_ROLES = [
  { role: "Full-Stack Developer (TypeScript/React/Node.js)", why: "Direct match with your 4+ years of experience." },
  { role: "Frontend Engineer (React/Next.js)", why: "Strong frontend background and performance work." },
  { role: "Backend Engineer (Node.js/TypeScript)", why: "Matches your interest in backend and architecture (after months 3–5)." },
  { role: "Software Engineer (Product team)", why: "Generalist roles common in German scale-ups." },
];

export const JOB_SEARCH_TIPS = [
  "English-speaking teams: search job boards with filters for English, and company career pages of international tech companies in Berlin, Munich, Hamburg.",
  "Language: this plan targets English-speaking teams; many Mittelstand companies require German, so check the job ad language first and never overstate a language level.",
  "Track every application here with a source URL — never rely on memory.",
  "Do not invent openings; only record roles you actually found, with their link and date.",
];

export const SALARY_GUIDE = [
  "Salaries in Germany are discussed as gross annual (Bruttojahresgehalt) in EUR.",
  "Net pay depends on tax class, church tax, health insurance and social contributions — estimate it with the official BMF calculator.",
  "Use official/credible data (e.g. Entgeltatlas) and the job ad itself; record the source and date for every number you note.",
  "Visa salary thresholds are set yearly — read them on the official page; this app does not hard-code them.",
];
