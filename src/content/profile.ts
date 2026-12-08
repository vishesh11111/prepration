/** Initial profile data taken from Vishesh's resume. Everything is editable in the app. */

export const INTRO_EN = `Hello, my name is Vishesh Kushwaha. I am a Full Stack Developer with over four years of professional experience building and deploying web applications.

My core technologies are JavaScript, TypeScript, React, Next.js, Node.js and Express. I also have hands-on experience with PostgreSQL, MongoDB, Redis, AWS, Docker and CI/CD.

In my most recent role at Suryavanshi Ventures, I worked on Brio Health, an AI-powered platform for doctors and medical students. My responsibilities included developing frontend applications, designing REST APIs, improving application performance and writing automated tests.

Previously, I worked at Recharge Trendd Setter and Beyond Key Systems, developing full-stack applications and collaborating with cross-functional teams.

I hold a Master's degree in Computer Science from APS University. I am particularly interested in scalable software architecture, backend engineering and solving complex technical problems.

I am now preparing for software engineering opportunities in Germany, where I hope to contribute my experience and continue growing professionally.`;

export const INTRO_EN_BEGINNER = `Hello, I'm Vishesh Kushwaha, a Full Stack Developer from India with over four years of experience.
I work mainly with JavaScript, TypeScript, React, Next.js and Node.js.
Most recently I worked on Brio Health, an AI-powered platform for doctors and medical students.
I'm now preparing for software engineering roles in Germany.`;

export const INTRO_EN_HINDI = `नमस्ते, मेरा नाम विशेष कुशवाहा है। मैं एक फुल स्टैक डेवलपर हूँ और मेरे पास वेब एप्लिकेशन बनाने और डिप्लॉय करने का चार साल से ज़्यादा का प्रोफेशनल अनुभव है।

मेरी मुख्य टेक्नोलॉजी JavaScript, TypeScript, React, Next.js, Node.js और Express हैं। मुझे PostgreSQL, MongoDB, Redis, AWS, Docker और CI/CD का भी प्रैक्टिकल अनुभव है।

सूर्यवंशी वेंचर्स में अपनी हाल की भूमिका में मैंने Brio Health पर काम किया, जो डॉक्टरों और मेडिकल छात्रों के लिए एक AI-आधारित प्लेटफ़ॉर्म है। मेरी ज़िम्मेदारियों में फ्रंटएंड एप्लिकेशन बनाना, REST API डिज़ाइन करना, एप्लिकेशन की परफ़ॉर्मेंस सुधारना और ऑटोमेटेड टेस्ट लिखना शामिल था।

इससे पहले मैंने Recharge Trendd Setter और Beyond Key Systems में फुल-स्टैक एप्लिकेशन बनाए और अलग-अलग टीमों के साथ काम किया।

मेरे पास APS यूनिवर्सिटी से कंप्यूटर साइंस में मास्टर डिग्री है। मुझे स्केलेबल सॉफ़्टवेयर आर्किटेक्चर, बैकएंड इंजीनियरिंग और जटिल तकनीकी समस्याओं को हल करने में ख़ास रुचि है।

अब मैं जर्मनी में सॉफ़्टवेयर इंजीनियरिंग के अवसरों की तैयारी कर रहा हूँ, जहाँ मैं अपना अनुभव देना और प्रोफेशनली आगे बढ़ना चाहता हूँ।`;

export const DEFAULT_PROFILE = {
  fullName: "Vishesh Kushwaha",
  location: "Satna, Madhya Pradesh, India",
  goal: "Get a suitable software engineering job in Germany.",
  headline: "Full Stack Developer — JavaScript, TypeScript, React, Next.js, Node.js",
  education: [
    { degree: "MSc Computer Science", institution: "APS University, Rewa", from: "2019", to: "2021", grade: "CGPA 7.6/10" },
    { degree: "BSc Computer Science", institution: "APS University, Rewa", from: "2016", to: "2019", grade: "CGPA 6.3/10" },
  ],
  experience: [
    { title: "Full Stack Developer", company: "Suryavanshi Ventures Pvt. Ltd.", from: "2024-03", to: "2026-07", bullets: ["Worked on Brio Health, an AI-powered platform for doctors and medical students.", "Developed frontend applications, designed REST APIs, improved application performance and wrote automated tests."] },
    { title: "Full Stack Developer", company: "Recharge Trendd Setter", from: "2023-08", to: "2023-12", bullets: ["Developed full-stack applications."] },
    { title: "Associate Software Engineer", company: "Beyond Key Systems", from: "2022-02", to: "2023-06", bullets: ["Developed full-stack applications and collaborated with cross-functional teams."] },
  ],
  skills: [
    { category: "Frontend", items: ["React.js", "Next.js", "Angular", "JavaScript ES6+", "TypeScript", "Tailwind CSS", "Material UI", "ShadCN", "Framer Motion", "HTML5", "CSS3", "Responsive web design", "PWA"] },
    { category: "Backend", items: ["Node.js", "Express.js", "REST APIs", "GraphQL", "WebSockets", "Microservices architecture", "JWT", "Authentication", "Authorization", "RBAC", "MVC"] },
    { category: "Databases", items: ["MongoDB", "MongoDB Atlas", "MySQL", "PostgreSQL", "Redis", "Prisma ORM", "Database design and optimisation"] },
    { category: "Cloud & DevOps", items: ["AWS EC2", "S3", "Lambda", "CloudFront", "GCP", "Docker", "CI/CD", "GitHub Actions", "GitLab CI/CD", "Nginx", "Vercel", "Netlify", "AWS Amplify", "PM2", "Linux deployment"] },
    { category: "Testing", items: ["Jest", "Unit testing", "Integration testing", "Postman", "Chrome DevTools"] },
    { category: "Other", items: ["Git", "GitHub", "GitLab", "Jira", "Agile/Scrum", "Figma handoff", "VS Code"] },
    { category: "AI tools", items: ["GitHub Copilot", "ChatGPT", "Claude"] },
  ],
  projects: [
    { name: "Nitecapp", description: "Hotel Management Platform", tech: [], evidence: "" },
    { name: "Brio Health", description: "AI-powered Health Platform", tech: [], evidence: "" },
    { name: "SchoolOS", description: "School Management System", tech: [], evidence: "" },
    { name: "Right Cause", description: "Non-profit PWA", tech: [], evidence: "" },
    { name: "Centrally", description: "Employee Management System", tech: [], evidence: "" },
    { name: "Serma", description: "Event Management System", tech: [], evidence: "" },
    { name: "Pickleball", description: "Game Score and Management App", tech: [], evidence: "" },
    { name: "Brio Training", description: "AI Training Platform", tech: [], evidence: "" },
  ],
  achievements: [
    { text: "Delivered 5+ production applications.", evidence: "" },
    { text: "Designed 15+ REST API endpoints.", evidence: "" },
    { text: "Improved frontend performance by 30–40%.", evidence: "" },
    { text: "Reduced manual QA time by 50%.", evidence: "" },
    { text: "Contributed to reducing regression bugs by 40%.", evidence: "" },
  ],
  certifications: [
    { name: "Problem Solving", issuer: "HackerRank", evidence: "" },
    { name: "JavaScript Algorithms and Data Structures", issuer: "freeCodeCamp", evidence: "" },
    { name: "REST API (Intermediate)", issuer: "HackerRank", evidence: "" },
  ],
  languages: [
    { name: "English", level: "Not yet assessed — add your level and evidence (e.g. certificate)", evidence: "" },
    { name: "German", level: "Not started — learning planned for months 7–10", evidence: "" },
  ],
  introEn: INTRO_EN,
  introDe: "",
};

export type ProfileData = typeof DEFAULT_PROFILE;

/** Empty profile for accounts created by the admin (the student fills it in later). */
export const blankProfile = (fullName: string, email: string, phone = "") => ({
  fullName, email, phone, location: "", goal: "", headline: "", linkedin: "", github: "",
  education: [], experience: [], skills: [], projects: [], achievements: [], certifications: [], languages: [],
  introEn: "", introDe: "",
});
