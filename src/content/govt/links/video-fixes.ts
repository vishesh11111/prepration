/**
 * Lesson videos that fit the lesson. The first lists replaced full lectures (35 min – 2 h 45 min) with short
 * videos on the same step; every replacement was checked on YouTube (title, channel and length, Dec 2026).
 * The second removes long English lectures where a short Hindi video and an article already cover the lesson.
 */
import type { LessonLinks, VideoLink } from "./lessons";

export const SHORT_HINDI_VIDEOS: [string, number, VideoLink][] = [
  ["algo-sort", 3, {"id": "tWCaFVJMUi8", "title": "L-3.1: How Quick Sort Works | Performance of Quick Sort with Example | Divide and Conquer", "channel": "Gate Smashers", "length": "13:26"}],
  ["cloud", 3, {"id": "-LvTwYC40_I", "title": "Emerging Trends in IoT: Technologies, Edge Computing, AI & ML, 5G Networks, and Blockchain", "channel": "Engineering Funda", "length": "8:05"}],
  ["eng-grammar", 3, {"id": "GkIdiS9Ynbs", "title": "Cloze Test | Best Tricks By Rani Mam | English Classes for SSC CGL/Bank PO/IBPS | in Hindi | Part-1", "channel": "English With Rani Mam", "length": "11:31"}],
  ["eng-rc", 0, {"id": "pBzp70CJPGg", "title": "Tricks to solve RC in Bank exam", "channel": "Adda247 Bank Exams", "length": "24:20"}],
  ["eng-rc", 1, {"id": "_1pJlXN7OjM", "title": "One word substitution Trick In Hindi | Best Short Trick to Remember One Word Substitutions", "channel": "Method classes", "length": "9:55"}],
  ["p1-env", 1, {"id": "NXqNwb9138Y", "title": "ugc net paper 1 : topic : pollution and its types", "channel": "Nisha Mittal", "length": "7:46"}],
  ["p1-env", 2, {"id": "_kgYcyBbkrc", "title": "(आपदा और विपदा) Natural Hazard And Digester Management \nUGC NET SET JRF PAPER -1", "channel": "INSTITUTE OF EXCELLENCE SHILLAI", "length": "19:23"}],
  ["p1-env", 3, {"id": "0VkzcWIS76w", "title": "kyoto Protocol (क्योटो प्रोटोकॉल) || UGC-NET Paper 1 || ENVIRONMENT || PDF NOTES", "channel": "Gulshan Academy", "length": "4:08"}],
  ["p1-hes", 1, {"id": "MHE4e8XFH3s", "title": "Kothari Commission 1964–66 Quick Revision | UGC NET Paper 1 Must Know Topic by Shiv Sir", "channel": "Vision JRF", "length": "10:52"}],
  ["p1-reasoning", 4, {"id": "9gp1LdUYs0o", "title": "💥5 Master Tricks to Solve DI in 5 Minutes | Data Interpretation | UGC NET Paper 1 | UGC NET MENTOR", "channel": "UGC NET MENTOR", "length": "14:31"}],
  ["p1-research", 0, {"id": "_EoALz7alYw", "title": "अनुसंधान की परिभाषा, महत्व और इसकी विशेषताएं| Research aptitude in Hindi| paper 1| UGC NET/JRF", "channel": "Commerce Net Point", "length": "15:42"}],
  ["p1-teaching", 2, {"id": "4n1bonhwsq8", "title": "Teacher Centred Vs. Learner Centred Methods शिक्षण विधियां (Methods of teaching ) UGC NET Paper-I", "channel": "Madhu Mangal Sinha", "length": "11:18"}],
  ["quant-arith", 4, {"id": "ATT1xIaXB7g", "title": "Alligation and Mixture Tricks in Hindi | मिश्रण | Math Aptitude for Bank SSC", "channel": "Sujeet Solution", "length": "14:05"}],
  ["quant-di", 0, {"id": "OTxawIqdiM0", "title": "NUMBER SERIES FOR ALL BANKING EXAMS | WRONG NUMBERS | NEXT TERMS | EXAMPANDIT  |@EXAMPANDIT1401", "channel": "Exampandit", "length": "19:41"}],
  ["reason-puzzle", 1, {"id": "A9cpmsvisFA", "title": "Floor Based Puzzle हिंदी में | मंजिल आधारित पहेली | SBI PO Mains Reasoning  By Kiran Mam", "channel": "Guidely - Bank & Insurance", "length": "27:34"}],
  ["reason-verbal", 0, {"id": "hO3hKiY88GE", "title": "Series Reasoning Tricks In Hindi || Alphabet Series in Reasoning || by VK MATH.", "channel": "VK MATH", "length": "9:32"}],
  ["reason-verbal", 1, {"id": "2yrNH9EZ1uk", "title": "Coding Decoding Reasoning Tricks in Hindi ( 100% Accuracy After this Video)", "channel": "Guidely - SSC & Railway", "length": "19:45"}],
  ["reason-verbal", 3, {"id": "JfZIfWoIC68", "title": "Reasoning : Direction Sense Test Common Problems - in Hindi", "channel": "Teach Me Daily", "length": "8:19"}],
  ["sec-threats", 4, {"id": "JGbqMdFYQLQ", "title": "Information Technology Act,2000 |Objectives of IT act|Importance| Important Sections #cybersecurity", "channel": "lets understand stop cramming", "length": "23:10"}],
];

export const DROP_LONG_ENGLISH: [string, number][] = [
  ["dbms-er", 3],
  ["dbms-index", 2],
  ["ds-linear", 3],
  ["ds-trees", 3],
  ["ds-trees", 4],
  ["algo-sort", 2],
  ["se-testing", 5],
  ["web-basics", 2],
  ["prog-c", 1],
  ["prog-oop", 0],
  ["engmath", 0],
  ["ai-basics", 2],
  ["cg", 1],
];

export function applyVideoFixes(links: Record<string, LessonLinks[]>) {
  for (const [t, i, v] of SHORT_HINDI_VIDEOS) { const l = links[t]?.[i]; if (l) l.hi = v; }
  for (const [t, i] of DROP_LONG_ENGLISH) { const l = links[t]?.[i]; if (l?.hi) delete l.en; }
}
