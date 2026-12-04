/**
 * English speaking programme: reference notes + a progressive course of 48 daily drills.
 * Every study day in the calendar gets the next drill (20 minutes, works without AI).
 */

export type Drill = {
  id: number;
  level: "Foundation" | "Technical explaining" | "Interview" | "Workplace";
  title: string;
  goal: string;
  warmup: string;          // pronunciation focus
  patterns: string[];      // sentences to repeat aloud (shadowing)
  task: string;            // 1–2 minute speaking task
  checklist: string[];     // self-check after speaking
};

const D = (id: number, level: Drill["level"], title: string, goal: string, warmup: string, patterns: string[], task: string, checklist: string[]): Drill =>
  ({ id, level, title, goal, warmup, patterns, task, checklist });

const BASIC_CHECK = ["Spoke for the full time without stopping", "Used at least 2 of today's patterns", "Clear pronunciation of today's warm-up sounds", "No 'umm' longer than 2 seconds — used a thinking phrase instead"];

export const DRILLS: Drill[] = [
  // ---------------- Foundation (1–12)
  D(1, "Foundation", "Introduce yourself in 60 seconds", "A clear, confident self-introduction.", "V vs W: very, video, work, web — top teeth on lip for V, round lips for W.",
    ["Hi, I'm Vishesh, a full-stack developer from India.", "I've been working in web development for over four years.", "I mainly work with React, Next.js and Node.js.", "Right now I'm preparing for software roles in Germany.", "In my free time I like learning new technologies."],
    "Introduce yourself in 60 seconds: who you are, your experience, your main technologies, your goal.", BASIC_CHECK),
  D(2, "Foundation", "Talk about your daily routine", "Present simple without mistakes.", "Final S sounds: works, builds, tests, reviews — say the S clearly.",
    ["I usually start work at ten in the morning.", "First, I check my messages and the task board.", "Then I work on new features or fix bugs.", "After lunch, we have a short team meeting.", "I finish the day by reviewing my code."],
    "Describe a normal working day from morning to evening (90 seconds). Use: first, then, after that, finally.", BASIC_CHECK),
  D(3, "Foundation", "Past tense: what did you do yesterday?", "Correct past tense and -ed endings.", "-ed endings: worked (t), deployed (d), tested (id). Don't add an extra syllable to 'worked'.",
    ["Yesterday I worked on the login page.", "I fixed a bug in the payment flow.", "I deployed a new version to staging.", "I tested the API with Postman.", "We discussed the design in a meeting."],
    "Tell what you did yesterday and last week at work (90 seconds). Only past tense.", [...BASIC_CHECK.slice(0, 2), "Every verb in past tense (-ed or irregular)", "Pronounced -ed correctly"]),
  D(4, "Foundation", "Experience sentences (present perfect)", "'I have worked…' vs 'I worked…'.", "TH sounds: think, three, the, that — tongue between teeth, not 'tink'/'da'.",
    ["I have worked with React for four years.", "I have built more than five production apps.", "I have never used Kubernetes in production.", "I worked at Beyond Key Systems from 2022 to 2023.", "I have just finished a new project."],
    "Talk about your experience: what you have done in your career so far (90 seconds).", [...BASIC_CHECK.slice(0, 2), "Present perfect for experience, past simple for finished periods with dates", "TH pronounced correctly"]),
  D(5, "Foundation", "Avoid common Indian-English mistakes", "Replace typical errors with natural English.", "Word stress: deVElopment, apPLIcation, comPUter, TEchnology.",
    ["I have four years of experience. (not: I am having)", "I'll get back to you. (not: I will revert back)", "Could you move the meeting earlier? (not: prepone)", "Please do what is needed. (not: do the needful)", "I have a question. (not: I have a doubt)"],
    "Explain your last project in 90 seconds while avoiding all five mistakes above.", [...BASIC_CHECK.slice(0, 2), "No 'I am having experience' / 'revert back' / 'doubt'", "Stress on the right syllable"]),
  D(6, "Foundation", "Articles a / an / the", "Use articles naturally.", "Schwa sound /ə/ in unstressed words: a, the, to, for — keep them short.",
    ["I built an API for a booking app.", "The API handles about a thousand requests per minute.", "We use a cache in front of the database.", "It's an important part of the system.", "The team decided to use PostgreSQL."],
    "Describe the architecture of one of your projects (90 seconds). Pay attention to a/an/the.", [...BASIC_CHECK.slice(0, 2), "a/an for first mention, the for known things", "Short, unstressed articles"]),
  D(7, "Foundation", "Thinking phrases instead of silence", "Sound fluent while thinking.", "Linking: 'Let me think about it' → let-me-thin-ka-bou-tit.",
    ["That's a good question, let me think for a second.", "So, the way I see it is…", "Let me put it another way.", "What I mean is…", "To be honest, I'm not 100% sure, but I think…"],
    "Answer three questions without preparation, starting each with a thinking phrase: What is your biggest strength? Why Germany? What did you learn last month?", BASIC_CHECK),
  D(8, "Foundation", "Asking clarifying questions", "Never answer a question you didn't understand.", "Rising intonation for yes/no questions; falling for wh-questions.",
    ["Sorry, could you repeat the question?", "Do you mean the frontend or the backend?", "Just to make sure I understood correctly — you're asking about…?", "Could you give me an example?", "Should I focus on performance or on scalability?"],
    "Imagine an unclear interview question: 'How would you improve the system?' Ask two clarifying questions, then answer (90 seconds).", BASIC_CHECK),
  D(9, "Foundation", "Numbers, dates and metrics", "Say numbers and results clearly.", "Teen vs ty: thirTEEN vs THIRty, fifTEEN vs FIFty.",
    ["We reduced the load time from four seconds to two point five seconds.", "That's an improvement of about forty percent.", "The API handles fifteen thousand requests per day.", "I joined the company in March twenty twenty-four.", "The team has five developers and one designer."],
    "Describe one achievement with real numbers (60–90 seconds): before, what you did, after.", [...BASIC_CHECK.slice(0, 2), "Numbers clear (teen vs ty)", "Only numbers you can explain and prove"]),
  D(10, "Foundation", "Likes, preferences and opinions", "Give opinions with reasons.", "Contractions: I'd, I'm, it's, that's — they sound natural.",
    ["I prefer TypeScript because it catches errors early.", "I'd rather work in a small team.", "In my opinion, testing saves time in the long run.", "I really enjoy solving performance problems.", "I'm not a big fan of very long meetings."],
    "Which technology do you like most and why? Which do you dislike and why? (90 seconds)", BASIC_CHECK),
  D(11, "Foundation", "Connecting ideas", "Use linking words for longer answers.", "Pausing at commas and full stops — don't rush.",
    ["First of all, I analysed the problem.", "In addition, I added unit tests.", "However, the main issue was the database.", "As a result, the page became much faster.", "Overall, it was a great learning experience."],
    "Tell the story of a bug you fixed using: first of all, in addition, however, as a result, overall (2 minutes).", BASIC_CHECK),
  D(12, "Foundation", "Review: introduction 2.0", "Combine everything from drills 1–11.", "Record yourself and listen: mark 3 words to improve.",
    ["Hello, my name is Vishesh Kushwaha.", "I'm a full-stack developer with over four years of experience.", "Most recently, I worked on Brio Health, an AI-powered platform.", "I'm particularly interested in scalable architecture.", "I'm now looking for opportunities in Germany."],
    "Give your full professional introduction (from your profile) in under 2 minutes without reading.", [...BASIC_CHECK, "Compared with drill 1 — clearly better?"]),
  // ---------------- Technical explaining (13–24)
  D(13, "Technical explaining", "Explain a concept simply (PREP)", "Point – Reason – Example – Point.", "Stress key technical words: CLOsure, aSYNC, deBOUNCE.",
    ["Simply put, a closure is a function that remembers its outer variables.", "The reason this matters is privacy and reuse.", "For example, a counter function keeps its count private.", "So closures help us write cleaner, safer code.", "Does that make sense so far?"],
    "Explain closures (or today's topic) using PREP in 90 seconds, as if to a junior developer.", ["Point first, then reason, example, point again", "No jargon without explanation", ...BASIC_CHECK.slice(2)]),
  D(14, "Technical explaining", "Explaining step by step", "Describe processes in order.", "Long vs short vowels: sheep/ship, full/fool, leave/live.",
    ["When a request comes in, it first hits the load balancer.", "Next, the API validates the input.", "After that, it checks the cache.", "If there's no cache hit, it queries the database.", "Finally, the response is sent back to the client."],
    "Explain what happens when you type a URL in the browser (2 minutes).", BASIC_CHECK),
  D(15, "Technical explaining", "Comparing technologies", "Comparatives and trade-offs.", "Weak 'than' /ðən/ — 'faster than' sounds like 'faster-thn'.",
    ["PostgreSQL is better for transactions than MongoDB.", "Redis is much faster, but it's more expensive per gigabyte.", "On the one hand…, on the other hand…", "It depends on the use case.", "The main trade-off here is consistency versus speed."],
    "Compare SQL and NoSQL databases: when would you choose each? (2 minutes)", [...BASIC_CHECK.slice(0, 2), "Mentioned a trade-off", "Ended with a recommendation"]),
  D(16, "Technical explaining", "Describing architecture", "Talk through a system diagram.", "Clear consonant clusters: frameworks, requests, deployments.",
    ["On the left, we have the client application.", "It talks to the API through a load balancer.", "The API is split into three services.", "Each service has its own database.", "Messages between services go through a queue."],
    "Describe the architecture of Capstone 2 or a past project as if pointing at a diagram (2 minutes).", BASIC_CHECK),
  D(17, "Technical explaining", "Explaining a bug and its fix", "Problem → cause → fix → prevention.", "Past tense -ed again: caused, noticed, reproduced, added.",
    ["We noticed that some users saw old data.", "The root cause was a missing cache invalidation.", "I reproduced the issue locally first.", "Then I invalidated the cache after every update.", "To prevent it, I added an integration test."],
    "Tell a real bug story: problem, root cause, fix, prevention (90 seconds).", BASIC_CHECK),
  D(18, "Technical explaining", "Giving a code review comment", "Polite, specific feedback.", "Softeners: 'maybe', 'I wonder if', 'what do you think about'.",
    ["Nice work — this is much easier to read.", "I wonder if we could extract this into a helper function.", "What do you think about adding a test for the empty case?", "This might cause a race condition when two users…", "Small nit: the variable name could be clearer."],
    "Give spoken feedback on a pull request with one positive point, two suggestions and one question (90 seconds).", BASIC_CHECK),
  D(19, "Technical explaining", "Estimation and numbers in design", "Talk through calculations aloud.", "Large numbers: a hundred million, two point five terabytes.",
    ["Let's assume we have ten million daily users.", "If each user makes ten requests, that's a hundred million per day.", "Divided by about a hundred thousand seconds, that's around a thousand requests per second.", "At peak, maybe three times more.", "So one database won't be enough for writes."],
    "Estimate QPS and storage for a URL shortener aloud (2 minutes).", BASIC_CHECK),
  D(20, "Technical explaining", "Explaining trade-offs and decisions", "Justify decisions like a senior engineer.", "Intonation: pause before the important part.",
    ["We chose a modular monolith instead of microservices.", "The main reason was team size.", "The downside is that we can't scale parts independently.", "If traffic grows, we can extract the booking module later.", "In hindsight, I would add monitoring earlier."],
    "Explain one technical decision you made: options, choice, reason, downside (2 minutes).", BASIC_CHECK),
  D(21, "Technical explaining", "Handling 'I don't know' honestly", "Turn gaps into growth.", "Confident tone — don't let your voice drop at the end.",
    ["I haven't used Kafka in production yet.", "However, I understand the core concepts like partitions and consumer groups.", "In a similar situation, I used RabbitMQ.", "I'd approach it by first reading the documentation and building a small prototype.", "It's definitely something I'm learning right now."],
    "Answer: 'Have you worked with Kubernetes?' honestly and positively (60 seconds).", BASIC_CHECK),
  D(22, "Technical explaining", "Explaining to a non-technical person", "Simple words, analogies.", "Slow down by 20% — clarity over speed.",
    ["Think of a cache like a notebook next to your desk.", "Instead of going to the library every time, you check your notes first.", "That's why the page loads faster.", "The trade-off is that the notes can be a little out of date.", "So we refresh them regularly."],
    "Explain what an API is to a friend who isn't technical, using an analogy (90 seconds).", BASIC_CHECK),
  D(23, "Technical explaining", "Live coding narration", "Think aloud while solving a problem.", "Fillers replaced: 'so', 'okay', 'now' instead of 'umm'.",
    ["Okay, first I'll clarify the input and output.", "My first idea is a brute-force solution with two loops.", "That would be O(n squared), so let's improve it.", "If I use a hash map, I can do it in one pass.", "Let me test it with an edge case — an empty array."],
    "Solve two-sum aloud from start to finish, narrating every step (2 minutes).", BASIC_CHECK),
  D(24, "Technical explaining", "Review: 5-minute tech talk", "Combine drills 13–23.", "Record and compare with drill 13.",
    ["Today I'd like to talk about…", "First, let me explain the problem.", "Here's how it works…", "The main benefit is…", "To sum up…"],
    "Give a 3–5 minute mini-talk on a topic you learned this month (intro, explanation, example, trade-offs, summary).", [...BASIC_CHECK, "Clear structure: intro → body → summary"]),
  // ---------------- Interview (25–36)
  D(25, "Interview", "Tell me about yourself (present–past–future)", "The most important interview answer.", "Smile while speaking — it changes your tone.",
    ["Currently, I'm a full-stack developer focusing on React and Node.js.", "Before that, I worked at Recharge Trendd Setter and Beyond Key Systems.", "Over the last four years I've delivered several production applications.", "Now I'm looking for a role where I can grow in architecture.", "That's why this position really interests me."],
    "Answer 'Tell me about yourself' using present → past → future in 90 seconds.", [...BASIC_CHECK.slice(0, 2), "Present → past → future structure", "Ended with why this job"]),
  D(26, "Interview", "STAR story: a challenge", "Situation, Task, Action, Result.", "Stress the result words: reduced, improved, delivered.",
    ["The situation was that our dashboard was very slow.", "My task was to improve the performance.", "I analysed the bundle and lazy-loaded heavy components.", "As a result, the load time improved by about thirty percent.", "I learned to always measure before optimising."],
    "Tell a STAR story about a technical challenge (2 minutes).", ["S, T, A, R all present", "'I' for your actions, not 'we' for everything", "Result with a number you can explain", "Ended with a learning"]),
  D(27, "Interview", "STAR story: teamwork and conflict", "Show collaboration skills.", "Polite softeners: 'I suggested', 'we agreed'.",
    ["We disagreed about which database to use.", "I suggested we list the pros and cons together.", "I listened carefully to my colleague's concerns.", "In the end, we agreed on PostgreSQL.", "The relationship stayed good, and the project went well."],
    "Tell a STAR story about a disagreement in your team (2 minutes).", ["S, T, A, R all present", "Shows listening and respect", ...BASIC_CHECK.slice(2)]),
  D(28, "Interview", "Strengths and weaknesses", "Honest, evidence-based answers.", "Sentence stress on key words.",
    ["One of my strengths is breaking down complex problems.", "For example, in my last project I…", "A weakness I've been working on is public speaking.", "That's why I practise every day and present in team meetings.", "I've already noticed a big improvement."],
    "Answer: 'What are your strengths and weaknesses?' with one real example each (2 minutes).", ["Real weakness + concrete improvement steps", "Example for the strength", ...BASIC_CHECK.slice(2)]),
  D(29, "Interview", "Why Germany? Why this company?", "Motivation with specific reasons.", "Names: Germany, Munich, Berlin — check stress.",
    ["I'm impressed by the engineering culture in Germany.", "I value quality, structure and long-term thinking.", "Your product solves a real problem in…", "Your tech stack matches my experience very well.", "I'm looking for a long-term role in an international team."],
    "Answer 'Why do you want to work in Germany and for us?' (90 seconds) for a company from your job tracker.", BASIC_CHECK),
  D(30, "Interview", "Talking about salary and notice period", "Calm, professional negotiation.", "Clear numbers and currency: sixty-five thousand euros gross per year.",
    ["Based on my research, I'm looking for a range of … to … euros gross per year.", "Of course, I'm open to discussing the whole package.", "My notice period is one month.", "I could start around … , depending on the visa process.", "Could you tell me more about the salary range for this role?"],
    "Role-play a salary and start-date question with researched numbers (90 seconds).", BASIC_CHECK),
  D(31, "Interview", "Questions for the interviewer", "Ask smart questions at the end.", "Question intonation.",
    ["What does a typical day look like for this role?", "How is the team structured?", "What would success look like after six months?", "How do you handle code reviews and testing?", "Which language does the team speak day to day?"],
    "Ask three good questions and explain why each matters to you (90 seconds).", BASIC_CHECK),
  D(32, "Interview", "Explaining your projects", "Your projects in 60 seconds each.", "Project names said clearly: Nitecapp, SchoolOS, Brio Health.",
    ["Brio Health is an AI-powered platform for doctors and medical students.", "My role was mainly on the frontend and the API.", "The most interesting challenge was…", "We used React, Node.js and PostgreSQL.", "The result was…"],
    "Explain two of your projects in 60 seconds each: what, your role, tech, challenge, result.", ["Only your real contribution", "Tech + challenge + result for each", ...BASIC_CHECK.slice(2)]),
  D(33, "Interview", "System design opening", "Start a design interview confidently.", "Slow, clear pace for requirements.",
    ["Before I start, I'd like to clarify the requirements.", "Who are the users and how many do we expect?", "Is it more read-heavy or write-heavy?", "What are the latency and availability targets?", "Let me summarise what I understood."],
    "Open a system design interview for a chat app: clarify requirements and summarise them (2 minutes).", BASIC_CHECK),
  D(34, "Interview", "Failure and learning", "Talk about mistakes maturely.", "Steady tone — no apologising every sentence.",
    ["Early in my career, I deployed without enough testing.", "It caused a small outage for about ten minutes.", "I took responsibility and fixed it quickly.", "Afterwards, I added automated tests to our pipeline.", "Since then, that hasn't happened again."],
    "Answer 'Tell me about a mistake you made' with STAR and the learning (90 seconds).", BASIC_CHECK),
  D(35, "Interview", "Handling pressure and deadlines", "Show prioritisation skills.", "Linking: 'first of all' → firs-to-fall.",
    ["When deadlines are tight, I first clarify priorities.", "I break the work into smaller tasks.", "I communicate early if something is at risk.", "For example, last year we had to deliver in two weeks…", "We delivered on time by cutting non-essential features."],
    "Answer: 'How do you work under pressure?' with an example (90 seconds).", BASIC_CHECK),
  D(36, "Interview", "Review: full mock interview", "Combine drills 25–35.", "Record the whole session.",
    ["Thank you for having me.", "That's a great question.", "Let me give you a concrete example.", "Does that answer your question?", "Thank you, I really enjoyed this conversation."],
    "Run a 10-minute mock interview in Mock Interviews (HR mode) and answer every question aloud.", [...BASIC_CHECK, "Used STAR for behavioural questions"]),
  // ---------------- Workplace (37–48)
  D(37, "Workplace", "Daily stand-up", "Short, clear status updates.", "Speak in short sentences.",
    ["Yesterday I finished the validation for the booking form.", "Today I'm going to write the integration tests.", "I'm blocked by the missing API key.", "Could someone help me with access to staging?", "That's all from my side."],
    "Give a 45-second stand-up update for today's real tasks.", ["Yesterday / today / blockers", "Under 60 seconds", ...BASIC_CHECK.slice(2)]),
  D(38, "Workplace", "Small talk with colleagues", "Relaxed, friendly conversation.", "Natural rhythm — stress content words only.",
    ["How was your weekend?", "Did you do anything nice?", "I went hiking with some friends.", "The weather's been great lately, hasn't it?", "Have a nice evening!"],
    "Have a 90-second imaginary small talk: weekend, weather, plans. Ask follow-up questions.", BASIC_CHECK),
  D(39, "Workplace", "Agreeing and disagreeing politely", "Disagree without conflict.", "Soft intonation when disagreeing.",
    ["I see your point, but I'm a bit worried about…", "That's a fair point.", "I'm not sure I agree, because…", "What if we tried … instead?", "I think we're on the same page."],
    "In a discussion about remote work, agree with one point and politely disagree with another (90 seconds).", BASIC_CHECK),
  D(40, "Workplace", "Running a short meeting", "Lead a discussion.", "Clear, slightly louder voice.",
    ["Thanks everyone for joining.", "The goal of today's meeting is to decide…", "Let's start with…", "Does anyone have anything to add?", "To wrap up, the next steps are…"],
    "Lead an imaginary 2-minute meeting: goal, discussion, decision, next steps.", BASIC_CHECK),
  D(41, "Workplace", "Asking for help and clarification", "Get unblocked quickly.", "Polite question forms: could you, would you mind.",
    ["Do you have five minutes? I'm stuck on something.", "I've already tried … and …", "Would you mind looking at this with me?", "Could you explain why this approach is better?", "Thanks, that really helped."],
    "Ask a senior colleague for help with a real problem you had (60–90 seconds).", BASIC_CHECK),
  D(42, "Workplace", "Presenting a demo", "Show your work confidently.", "Signpost words: first, as you can see, next.",
    ["Let me share my screen.", "As you can see, the user can now filter by status.", "Next, I'll show you the error handling.", "One limitation is that…", "Any questions or feedback?"],
    "Demo a feature you built (real or capstone) in 2 minutes.", BASIC_CHECK),
  D(43, "Workplace", "Phone and video calls", "Handle calls with recruiters.", "Clear spelling: alphabet letters, email addresses.",
    ["Hello, this is Vishesh Kushwaha speaking.", "Sorry, the connection is a bit bad — could you repeat that?", "Let me spell my name: V-I-S-H-E-S-H.", "My email is … at gmail dot com.", "Thanks for calling, I look forward to hearing from you."],
    "Role-play a first call with a recruiter: introduce yourself, spell your name, confirm an interview time (90 seconds).", BASIC_CHECK),
  D(44, "Workplace", "Giving and receiving feedback", "Constructive feedback culture.", "Warm tone.",
    ["Thanks for the feedback — that's really helpful.", "Could you give me an example so I can improve?", "I'll work on that in the next sprint.", "One thing that worked really well was…", "One thing we could improve is…"],
    "Respond to the feedback 'Your PRs are too large' and give one piece of feedback to a teammate (90 seconds).", BASIC_CHECK),
  D(45, "Workplace", "Explaining delays and risks", "Communicate problems early.", "Calm, steady pace.",
    ["I want to flag a risk early.", "The integration is taking longer than expected.", "The main reason is…", "I suggest we move the deadline by two days or reduce the scope.", "I'll keep you updated tomorrow."],
    "Tell your manager that a feature will be late, explain why, and propose two options (90 seconds).", BASIC_CHECK),
  D(46, "Workplace", "Retrospective", "Reflect on what went well.", "Contrast stress: WENT well vs DIDN'T go well.",
    ["What went well was our communication.", "What didn't go so well was the testing at the end.", "I think we should start writing tests earlier.", "Let's try that for the next sprint.", "Thanks everyone, good sprint."],
    "Give your input for a sprint retrospective: one good thing, one problem, one improvement (90 seconds).", BASIC_CHECK),
  D(47, "Workplace", "Negotiating priorities", "Say no politely.", "Polite but firm intonation.",
    ["I'd love to help, but I'm currently working on the release.", "Could this wait until Thursday?", "If it's urgent, which task should I deprioritise?", "Let's check with the product owner.", "I'll let you know as soon as I'm free."],
    "A colleague asks for urgent help while you're on a deadline. Respond politely and propose a solution (60–90 seconds).", BASIC_CHECK),
  D(48, "Workplace", "Review: full working day in English", "Combine drills 37–47.", "Record and compare with drill 1 — notice your progress!",
    ["Good morning everyone.", "Here's my update for today.", "Could we quickly discuss…?", "Let me show you what I built.", "See you tomorrow!"],
    "Speak through a whole imaginary working day in 3 minutes: stand-up, a question to a colleague, a short demo, small talk.", [...BASIC_CHECK, "Compared with drill 1 recording — list 3 improvements"]),
];

export const DRILL_MAP = new Map(DRILLS.map((d) => [d.id, d]));

/** The drill for a given study-day number (cycles through all 48; each new cycle aims for longer, faster answers). */
export function drillForDay(dayNumber: number): { drill: Drill; cycle: number } {
  const idx = (Math.max(1, dayNumber) - 1) % DRILLS.length;
  return { drill: DRILLS[idx]!, cycle: Math.floor((Math.max(1, dayNumber) - 1) / DRILLS.length) + 1 };
}

export const DAILY_METHOD = [
  "1. Warm-up (3 min): repeat the pronunciation focus words slowly, then at normal speed.",
  "2. Shadowing (5 min): press Listen, then repeat each pattern sentence immediately after the voice — same rhythm and intonation. 3 times each.",
  "3. Speaking task (7 min): think for 30 seconds, then speak for 1–2 minutes without stopping. Use the microphone so a transcript is saved.",
  "4. Self-check (3 min): read your transcript, tick the checklist, write down 2 sentences you want to say better.",
  "5. Repeat the task once more (2 min) using the improved sentences — the second attempt is where you learn most.",
];

/** Reference notes (Markdown) shown in the English trainer and saved to Notes on request. */
export const SPEAKING_NOTES = `## How to improve speaking fast (daily, 20 minutes)
${DAILY_METHOD.map((l) => `- ${l}`).join("\n")}
- **Consistency beats intensity**: 20 minutes every day is better than 3 hours on Sunday.
- **Record yourself** at least twice a week and listen back — you will hear mistakes you don't notice while speaking.
- **Think in English** in small moments: describe what you're doing ("Now I'm opening the terminal…").

## Pronunciation tips for Hindi speakers
| Sound | Common issue | Practise with |
|---|---|---|
| **V vs W** | both said like "व" | **v**ery, **v**ideo, ser**v**er (top teeth on lip) vs **w**ork, **w**eb, net**w**ork (round lips) |
| **TH** /θ/ /ð/ | said as "t"/"d" | **th**ink, **th**ree, **th**e, **th**at — tongue between the teeth |
| **Z** | said as "j" | **z**ero, **z**one, ea**s**y, use**s** |
| **Final S / -es** | dropped | work**s**, test**s**, change**s** |
| **-ed endings** | extra syllable | work**ed** = "workt", deploy**ed** = "deployd", test**ed** = "test-id" |
| **Word stress** | wrong syllable | de**VEL**opment, ap-pli-**CA**-tion, **CA**-te-go-ry, de**TER**mine, **DE**velop-er |
| **Schwa /ə/** | every vowel full | **a**bout, comp**u**ter, th**e** – small words are short and weak |
| **Retroflex T/D** | "ṭ"/"ḍ" sound | keep the tongue just behind the teeth, not curled back |

## Common Indian-English phrases → international English
| Instead of… | Say… |
|---|---|
| I am having four years of experience. | I have four years of experience. |
| I will revert back. | I'll get back to you. |
| Please do the needful. | Could you please take care of this? |
| I have a doubt. | I have a question. |
| Prepone the meeting. | Move the meeting earlier. |
| Kindly do… | Could you please…? |
| Same to same | exactly the same |
| What is your good name? | What's your name? |
| I am knowing / I am understanding | I know / I understand |
| Myself Vishesh. | I'm Vishesh. / My name is Vishesh. |
| Discuss about / return back / repeat again | discuss / return / repeat |
| Out of station | out of town / travelling |

## Grammar to get right in speaking
- **Present perfect for experience**: "I **have worked** with React for four years." Past simple with a finished time: "I **worked** there **in 2023**."
- **Articles**: *a/an* first mention, *the* when both know which one: "I built **an** API. **The** API handles…"
- **Third person -s**: "He **works**", "The service **handles**…".
- **Questions**: "**Could you** tell me…?" / "**What does** this function do?" (not "What this function does?").
- **Uncountable**: information, feedback, advice, equipment, software — no plural: "some feedback", not "feedbacks".

## Thinking phrases (instead of silence or "umm")
- "That's a good question — let me think for a second."
- "So, the way I see it is…"
- "Let me put it another way."
- "If I understand correctly, you're asking about…"
- "To be honest, I haven't done that yet, but here's how I'd approach it…"

## Answer frameworks
- **PREP** (opinions, explanations): **P**oint → **R**eason → **E**xample → **P**oint.
- **STAR** (behavioural questions): **S**ituation → **T**ask → **A**ction (what *you* did) → **R**esult (with a number you can explain) + learning.
- **Present → Past → Future** ("Tell me about yourself"): what you do now → how you got here → what you want next and why this job.
- **Problem → Cause → Fix → Prevention** (bug stories).

## Interview phrase bank
- "In my most recent role, I was responsible for…"
- "One example that comes to mind is…"
- "The main challenge was…, so I…"
- "As a result, … improved by about …"
- "What I learned from that is…"
- "Could you tell me more about the team / the product / the next steps?"

## Meetings & stand-ups
- Stand-up: "Yesterday I…, today I'm going to…, I'm blocked by…"
- Opinion: "I see your point, but…" / "What if we…?" / "I'm on the same page."
- Clarify: "Just to make sure we're aligned…" / "Could you give an example?"
- Close: "So the next steps are…" / "I'll follow up by email."

## Phone and video calls
- "Hello, this is Vishesh speaking." · "Sorry, you broke up — could you repeat that?"
- Spelling: "That's V as in Victor, I as in India…" · "at" = @, "dot" = .
- "Let me confirm: Tuesday the 3rd at 2 pm Berlin time, correct?"
`;
