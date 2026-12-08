/**
 * Full-course YouTube playlists per topic, from the teaching channels' own uploads.
 * Every id was checked against YouTube's oEmbed endpoint (title + channel confirmed), Dec 2026.
 */
export type Playlist = { id: string; title: string; channel: string; lang: "hi" | "en" };

const P = (id: string, channel: string, title: string, lang: "hi" | "en"): Playlist => ({ id, channel, title, lang });

const GS = "Gate Smashers";
const NESO = "Neso Academy";

const BY_SUBJECT: Record<string, Playlist[]> = {
  dbms: [P("PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y", GS, "DBMS Complete Playlist", "hi"), P("PLBlnK6fEyqRiyryTrbKHX1Sh9luYI0dhX", NESO, "Database Management Systems (DBMS)", "en")],
  cn: [P("PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_", GS, "Computer Networks (Complete Playlist)", "hi"), P("PLBlnK6fEyqRgMCUAG0XRw78UA8qnv6jEx", NESO, "Computer Networks", "en")],
  os: [P("PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p", GS, "Operating System (Complete Playlist)", "hi"), P("PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O", NESO, "Operating System", "en")],
  ds: [P("PLxCzCOWd7aiEwaANNt3OqJPVIxwp2ebiT", GS, "Data Structure", "hi"), P("PLBlnK6fEyqRj9lld8sWIUNwlKfdUoPd1Y", NESO, "Data Structures", "en"), P("PLdo5W4Nhv31bbKJzrsKfMpo_grxuLl8LU", "Jenny's Lectures CS IT", "Data Structures and Algorithms", "en")],
  algo: [P("PLxCzCOWd7aiHcmS4i14bI0VrMbZTUvlTa", GS, "Design and Analysis of Algorithms (DAA)", "hi"), P("PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O", "Abdul Bari", "Algorithms", "en")],
  se: [P("PLxCzCOWd7aiEed7SKZBnC6ypFDWYLRvB2", GS, "Software Engineering", "hi")],
  digital: [P("PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm", NESO, "Digital Electronics", "en")],
  coa: [P("PLxCzCOWd7aiHMonh3G6QNKq53C6oNXGrX", GS, "Computer Organization and Architecture (Complete Playlist)", "hi"), P("PLBlnK6fEyqRgLLlzdgiTUKULKJPYc0A4q", NESO, "Computer Organization & Architecture (COA)", "en")],
  sec: [P("PLxCzCOWd7aiGnXrHnMcFFPM4lUwQlR7ZT", GS, "Cybersecurity & Ethical Hacking", "hi"), P("PLBlnK6fEyqRgJU3EsOYDTW7m6SUmW6kII", NESO, "Cryptography & Network Security", "en")],
  web: [P("PLrjkTql3jnm8d1ddpVKifXO_fPjSKATCp", "Education 4u", "Web Technology (WT)", "hi")],
  dwdm: [P("PLxCzCOWd7aiHUUi6ZlansKbDw_cXut0El", GS, "Big Data (Complete Playlist)", "hi")],
  cloud: [P("PLxCzCOWd7aiHRHVUtR-O52MsrdUSrzuy4", GS, "Cloud Computing (Complete Course)", "hi")],
  toc: [P("PLxCzCOWd7aiFM9Lj5G9G_76adtyb4ef7i", GS, "TOC (Theory of Computation)", "hi"), P("PLBlnK6fEyqRhd3kSEsaT5rxvVnIh4UK-r", NESO, "Theory of Computation (TOC)", "en")],
  compiler: [P("PLxCzCOWd7aiEKtKSIHYusizkESC42diyc", GS, "Compiler Design (Complete Playlist)", "hi"), P("PLBlnK6fEyqRgfOB2fidzM9n11SQIA76_e", NESO, "Compiler Design – Quick Concepts", "en")],
  discrete: [P("PLxCzCOWd7aiH2wwES9vPWsEL6ipTaUSl3", GS, "Discrete Mathematics", "hi"), P("PLBlnK6fEyqRhqJPDXcvYlLfXPh37L89g3", NESO, "Discrete Mathematics", "en")],
  engmath: [P("PLxCzCOWd7aiGmXGb0t8YXtWl7qAe6hk25", GS, "Linear Algebra (Complete Playlist)", "hi")],
  ai: [P("PLxCzCOWd7aiHGhOHV-nwb0HR5US5GFKFI", GS, "Artificial Intelligence (Complete Playlist)", "hi"), P("PLBlnK6fEyqRi-VHKpqEQNIjotoP-e9lht", NESO, "Machine Learning (ML)", "en")],
  quant: [P("PLAr0hfIonl-GidmJdHm1GWVgAPcyjJN9b", "Career Definer", "Bank Mains Exam 2026 Preparation", "hi")],
  english: [P("PLhrnHPBcOqMkf0Cm5J9CTDVLyRMTjPUIU", "Dear Sir", "English Grammar Course", "hi")],
  graphics: [P("PLxCzCOWd7aiH2neELedJ9eXc8iR49oNVV", GS, "Computer Graphics (Complete Playlist)", "hi")],
  paper1: [P("PLk8aZZBNGpbliq2_j6Rsm9v3Xyp9I3Ags", "PW UGC NET", "UGC NET Paper 1 Complete Course", "hi")],
  ga: [P("PLAr0hfIonl-GidmJdHm1GWVgAPcyjJN9b", "Career Definer", "Bank Mains Exam 2026 Preparation", "hi")],
  gs: [P("PLJ0PDUtEYgazZtO-2TmW3_cBjBo-NK2b1", "Parcham Classes", "2025 Static GK", "hi")],
};

const BY_TOPIC: Record<string, Playlist[]> = {
  "gs-polity": [P("PLJ0PDUtEYgazGVg-oaZCqfWq0rAt7CJY7", "Parcham Classes", "Complete Polity for SSC CGL/CHSL", "hi"), P("PL8-0EwmX2J5U5QbdmwlNgz-6du_2TNWIc", "Study Norms", "Indian Polity Classes for SSC CGL — complete syllabus", "hi")],
  "gs-geography": [P("PLJ0PDUtEYgawuAiaoHrb7Hl6i9ZKH6yXt", "Parcham Classes", "Indian Geography for All Competitive Exams", "hi"), P("PLJ0PDUtEYgayB2hbxw3aHF2aMgMhfrdm3", "Parcham Classes", "World Geography & Maps", "hi")],
  "gs-science": [P("PLJ0PDUtEYgayA3iLLo-jwuKacvkSplM0-", "Parcham Classes", "General Science for Competitive Exams", "hi")],
  "gs-static": [P("PLJ0PDUtEYgazZtO-2TmW3_cBjBo-NK2b1", "Parcham Classes", "2025 Static GK", "hi")],
  "prog-c": [P("PLBlnK6fEyqRggZZgYpPMUxdY1CYkZtARR", NESO, "C Programming", "en")],
  "prog-oop": [P("PLBlnK6fEyqRhoD7JxXd_untFzygrlOCbT", NESO, "Object Oriented Programming (C++)", "en")],
  "quant-di": [P("PLAr0hfIonl-HBXINrTkxFY_FqVwXcwcr-", "Career Definer", "All Types of Prelims Data Interpretation", "hi")],
  "prog-lang": [P("PLrjkTql3jnm8d1ddpVKifXO_fPjSKATCp", "Education 4u", "Web Technology (WT)", "hi")],
  "prog-python": [P("PLfMKTvvq5oWEv2a-c6Ne-mBP_FJalX4R8", "Telusko Alien", "Complete Python Course (Hindi)", "hi"), P("PLsyeobzWxl7omDoEYrrf3oXvXxa6MPgek", "Telusko", "Complete Python Course", "en")],
  "cn-mobile": [P("PLrjkTql3jnm-kLRBgIt8kvuwbTScoI2IJ", "Education 4u", "Mobile Computing (MC)", "hi"), P("PLYwpaL_SFmcAjqrKO-b9UMa2AaAlzZY7D", "5 Minutes Engineering", "Mobile Communication", "hi")],
  "p1-research": [P("PLMgC97SmAEO_gsg5t6gtz2bkRJonhumeb", "UGC NET By StudyIQ", "Paper 1 — Research Aptitude", "hi"), P("PLk8aZZBNGpbliq2_j6Rsm9v3Xyp9I3Ags", "PW UGC NET", "UGC NET Paper 1 Complete Course", "hi")],
  "p1-teaching": [P("PL2IYWIGYC_4yxwrTwxWpV-WmWph5-9Vkg", "Adda247 UGC NET", "Paper 1 — Teaching Aptitude", "hi"), P("PLk8aZZBNGpbliq2_j6Rsm9v3Xyp9I3Ags", "PW UGC NET", "UGC NET Paper 1 Complete Course", "hi")],
};

export function playlistsFor(topicId: string, subject: string): Playlist[] {
  return BY_TOPIC[topicId] ?? BY_SUBJECT[subject] ?? [];
}
export const playlistUrl = (id: string) => `https://www.youtube.com/playlist?list=${id}`;
