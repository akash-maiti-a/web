export const profile = {
  name: 'Akash Maiti',
  first: 'Akash',
  last: 'Maiti',
  roleLines: ['Cybersecurity Engineer', 'Software Engineer', 'ECE Honors @ UT Austin', 'Austin, TX'],
  status: 'Open to software engineering & cybersecurity roles',
  location: 'Austin, TX',
  email: 'akash.maiti@utexas.edu',
  github: 'https://github.com/akash-maiti-a',
  linkedin: 'https://linkedin.com/in/akash--maiti',
  resume: null as string | null,
  x: null as string | null,
};

export const about = {
  line: ['I build software,', 'then I try to', 'break', 'it'],
  body: [
    'Electrical & Computer Engineering Honors student at UT Austin, graduating May 2028, working where software meets security.',
    'I triage alerts as a Regional SOC Analyst, write CTF challenges for TraceLabs, and spent 2026 as a Security Engineering Intern at DevRev working on sandboxing and agentic workflows.',
  ],
};

export type Role = { company: string; role: string; start: string; end: string; tags: string[] };

export const experience: Role[] = [
  { company: 'TraceLabs', role: 'CTF Challenges Creator', start: 'Sep 2026', end: 'Present', tags: ['CTF Design', 'Challenge Engineering'] },
  { company: 'University of Texas at Austin', role: 'Regional SOC Analyst', start: 'Mar 2025', end: 'Present', tags: ['Threat Detection', 'Incident Forensics', 'CDSA', 'PowerShell', 'Splunk', 'Bash'] },
  { company: 'DevRev', role: 'Security Engineering Intern', start: 'Jan 2026', end: 'Aug 2026', tags: ['AWS Lambda', 'Sandboxing', 'Agentic Workflows', 'Synthetic Data'] },
  { company: 'Strauss Center for International Security and Law', role: 'Consultant', start: 'Aug 2025', end: 'May 2026', tags: ['Vulnerability Assessment', 'HIPAA', 'Remediation'] },
  { company: 'Real Life Data', role: 'Software Intern', start: 'May 2023', end: 'Sep 2023', tags: ['Python', 'Data Pipelines'] },
];

export type Org = { company: string; positions: { role: string; start: string; end: string }[]; tags: string[] };

export const organizations: Org[] = [
  { company: 'Longhorn Developers', positions: [{ role: 'Technical Lead, Mobilize UT', start: 'Sep 2025', end: 'Present' }, { role: 'Developer', start: 'Jun 2025', end: 'Sep 2025' }], tags: ['App Development', 'Accessibility'] },
  { company: 'ISSS', positions: [{ role: 'Corporate Lead', start: 'Sep 2025', end: 'Present' }, { role: 'Member', start: 'Aug 2024', end: 'Sep 2025' }], tags: ['Sponsorships', 'Outreach'] },
  { company: 'HASH', positions: [{ role: 'CCDC & CPTC Team Member', start: 'Mar 2025', end: 'Present' }, { role: 'Member', start: 'Jan 2025', end: 'Mar 2025' }], tags: ['CCDC', 'System Hardening', 'Incident Response'] },
  { company: 'Navigo', positions: [{ role: 'Software Lead', start: 'Sep 2024', end: 'Aug 2026' }], tags: ['LLM Summarization', 'Agentic Coding'] },
];

export type Project = {
  id: string;
  name: string;
  summary: string;
  role: string;
  dates: string;
  stack: string[];
  link: string | null;
  art: 'scan' | 'pose' | 'qubit' | 'arena' | 'empty';
  kicker: string;
  placeholder?: boolean;
};

export const projects: Project[] = [
  {
    id: '01',
    name: 'LLMVulnTesting',
    summary: 'LLM-assisted vulnerability scanner: Semgrep and Pysa findings triaged by a local LLM and scored against ground truth. Precision 38% → 50% on real apps while keeping 91% of true positives.',
    role: 'Creator',
    dates: 'Oct 2026 – Present',
    stack: ['Python', 'Semgrep', 'Pysa', 'Ollama', 'Docker'],
    link: 'https://akash-maiti-a.github.io/llmvulntesting/',
    art: 'scan',
    kicker: 'Break it before they do',
  },
  {
    id: '02',
    name: 'ClimbAI',
    summary: 'Climbing form analysis & feedback from pose estimation.',
    role: 'Creator',
    dates: 'Jan 2025',
    stack: ['OpenPose', 'React', 'Python', 'Node.js'],
    link: null,
    art: 'pose',
    kicker: 'Read the body, fix the move',
  },
  {
    id: '03',
    name: 'LQC Qubit Collaboratory',
    summary: 'Quantum programs written in Qiskit and deployed on a real quantum computer.',
    role: 'Participant',
    dates: 'Jul – Aug 2025',
    stack: ['Qiskit', 'Python'],
    link: null,
    art: 'qubit',
    kicker: 'Ran on real hardware',
  },
  {
    id: '04',
    name: 'ARENA',
    summary: 'Deterministic cyber-defense sparring range where a constrained Challenger and a detect-and-respond Warden compete. Found a hidden determinism bug, shipped v2 agents, and re-measured on held-out seeds: Adaptive Warden scalar 0.772 → 0.906.',
    role: 'Creator',
    dates: 'Oct – Nov 2026',
    stack: ['Python', 'Reinforcement learning', 'React', 'TypeScript'],
    link: 'https://akash-maiti-a.github.io/agentplayground/',
    art: 'arena',
    kicker: 'Look before you hold',
  },
];

export const skills = [
  { group: 'Security Ops', items: ['Threat Detection', 'Incident Forensics', 'Incident Response', 'System Hardening', 'Vulnerability Assessment', 'Splunk', 'PowerShell', 'Bash', 'CDSA', 'HIPAA'] },
  { group: 'Languages', items: ['Python', 'C/C++', 'Java', 'JavaScript', 'SQL (PostgreSQL)', 'NoSQL (Firebase, Redis)', 'Qiskit'] },
  { group: 'Frameworks', items: ['React', 'React Native', 'Node.js', 'PyTorch', 'TensorFlow', 'OpenCV', 'Pandas', 'Supabase', 'Cloudflare'] },
  { group: 'Specialized', items: ['Agentic Workflows', 'Reinforcement Learning', 'Containerized Sandboxing', 'Synthetic Data Pipelines', 'AWS Lambda'] },
];

export const education = {
  school: 'The University of Texas at Austin',
  degree: 'B.S. Electrical and Computer Engineering Honors',
  graduation: 'May 2028',
  honors: ['University Honors', 'T.W. Whaley Friends of Alec Endowed Scholarship ($36,000 total award value)'],
  coursework: ['Software Design', 'Algorithms', 'Data Structures', 'MIS', 'Security', 'Software Testing'],
};
