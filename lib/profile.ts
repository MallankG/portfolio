// Verified facts only. Edit here; the page and the drawings read from this file.
export const LINKS = {
  email: "mgogri@usc.edu",
  github: "https://github.com/MallankG",
  linkedin: "https://linkedin.com/in/mallankgogri",
  resume: "https://drive.google.com/file/d/12o4LB4kmitKOuLRYIqNSWX35xZf_Hn4T/view",
  leetcode: "https://leetcode.com/u/MallankG/",
  codechef: "https://www.codechef.com/users/mallankg",
  codeforces: "https://codeforces.com/profile/mallankg",
};

export const EDUCATION = {
  usc: {
    school: "University of Southern California", degree: "M.S. Computer Science", when: "Los Angeles, Aug 2026 to May 2028",
    courses: ["Analysis of Algorithms (CSCI 570)", "Database Systems (CSCI 585)"],
    roles: [{ title: "Student Worker, Learning Environments", org: "USC ITS", when: "2026 to now",
      points: ["Frontline technical support on learning technology for faculty, staff and students.", "Sets up AV equipment, computers and projectors in classrooms."] }],
  },
  djsce: {
    school: "DJ Sanghvi College of Engineering", degree: "B.Tech Information Technology, Honors in DevOps", when: "Mumbai, Nov 2022 to May 2026", grade: "CGPA 9.05 out of 10",
    roles: [
      { title: "Research Lead", org: "DJ InIT.ai, the AI and ML committee", when: "2025 to 2026", points: ["Led a 4-member research team."] },
      { title: "Marketing Head", org: "Google Developer Groups DJSCE", when: "2024 to 2025", points: ["Led a 15-member team.", "Secured INR 1 lakh+ in sponsorships.", "Helped organize a hackathon with 1,000+ registrations and a Cloud Study Jam."] },
      { title: "Vice President", org: "DJSCE MUN Society", when: "2023 to 2024", points: ["Led a 50+ member organization.", "Hosted conferences with 150+ delegates."] },
    ],
  },
};

export const INTERNSHIPS: { title: string; org: string; when: string; points: string[]; stack?: string[] }[] = [
  { title: "Incoming Software Engineer Intern", org: "Meta", when: "Menlo Park, CA, 17 May to 6 Aug 2027", points: [] },
  { title: "Software Engineer Intern", org: "Quickyearning", when: "Mumbai, Jul to Sep 2025",
    points: [
      "Built FastAPI and Pandas pipelines over NSE and BSE market data at 150 ms P80 latency, up to 3,000 instruments per stream.",
      "Designed a LangChain multi-agent system combining an LSTM price forecaster with FinBERT sentiment, streamed over WebSockets.",
      "Led the move from React to Next.js server rendering and from Redux to Zustand, for speed, search and upkeep.",
      "Added TradingView charts on a live WebSocket API.",
      "Worked with engineers and designers to test, debug and ship analytics, signal and charting features.",
    ],
    stack: ["FastAPI", "Pandas", "LangChain", "FinBERT", "WebSockets", "Next.js", "Zustand"] },
  { title: "Software Engineer Intern", org: "Theta Sound", when: "Chennai, Feb to Jul 2025",
    points: [
      "Built real-time stress detection from earbud heart-rate signals with TensorFlow Lite and on-device signal processing.",
      "Used those readings to trigger adaptive sound therapy, with automatic playback.",
      "Wrote a Python algorithm that models behaviour by time and place for context-aware automation.",
      "Built an event-driven cloud system with Firebase Cloud Functions and the Web Audio API for low-latency inference.",
    ],
    stack: ["TensorFlow Lite", "Signal processing", "Python", "Firebase", "Web Audio API"] },
];

export const RESEARCH_ROLES = [
  { title: "Researcher, AI Trust Lab", org: "USC, Transparency pillar", when: "Oct 2026 to now", points: ["Blind-scored 72 model responses, built the team's slide deck and contribute to the paper."] },
  { title: "Research Assistant", org: "USC Civil and Environmental Engineering", when: "Starts Jan 2027", points: ["Studying how community sentiment can signal disaster recovery."] },
];

export const RESEARCH = [
  { title: "Knowledge Graph Augmented Multilingual Benchmark for Factual LLM Evaluation", note: "First author. Accepted at MAI-2026, to appear in Springer LNEE.",
    about: "Three domain graphs (biomedical, legal, sports) turned into multilingual questions for language models. I did the fine-tuning." },
  { title: "FASAL: Ensemble Crop Recommendation using Google Earth Engine and XAI", note: "Co-author. ICERECT 2025 (IEEE).", link: "https://ieeexplore.ieee.org/document/11377206",
    about: "A soft-voting ensemble over 7 soil and weather features and 22 crops, with satellite vegetation data and plain-language explanations." },
  { title: "Transfer Learning with Pretrained CNNs for Lung Disease Classification", note: "Co-author.", link: "https://github.com/MallankG/Lung-Disease-Classification",
    about: "16 pretrained networks fine-tuned on chest X-rays. My part was preprocessing, training and monitoring." },
  { title: "Privacy-preserving, occlusion-robust human action recognition", note: "First author. In progress.",
    about: "Recognising actions from body skeletons with adaptive graph convolutions, so no faces are needed." },
];

export const SKILLS = [
  { group: "Languages", items: ["Python", "C++", "TypeScript", "JavaScript", "Java", "C", "SQL"] },
  { group: "AI and ML", items: ["LangChain", "Hugging Face", "RAG", "Multi-agent systems", "LLM evaluation", "PyTorch", "scikit-learn"] },
  { group: "Backend and data", items: ["FastAPI", "Node.js", "Express", "PostgreSQL", "MongoDB", "Supabase", "Redis", "Pinecone"] },
  { group: "Web", items: ["React", "Next.js", "Tailwind"] },
  { group: "Cloud and tools", items: ["AWS", "Docker", "GitHub Actions", "Git", "Postman", "Kaggle"] },
];

export const ACHIEVEMENTS = [
  "Top 10 in AI at the USC hackathon out of 90+ teams (2026)",
  "Top 3 in the Financial track at TrojanHacks 2026",
  "Runner-Up among 50+ teams at Techathon Hackathon, MCC College (2025)",
  "6th place out of 400+ teams at TechFiesta Hackathon, Pune Institute of Computer Technology (2025)",
  "Top 10 of 60+ teams at Codeshastra XI Hackathon, DJSCE (2025)",
  "3rd place at Plannered Business Hackathon, E-Summit '23 (2023)",
  "Google Cloud Skill Badges: Gemini for Cloud Architects, Prompt Design in Agent Platform, Responsible AI, Introduction to Responsible AI, Introduction to LLMs, Introduction to Generative AI",
  "ML x Generative AI '25 Program by Oxford Machine Learning School and AI for Global Goals",
  "CodeChef 1 star (1313)",
  "Member of Cohere Labs Open Science Community",
];

