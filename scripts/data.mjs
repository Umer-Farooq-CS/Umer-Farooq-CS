// Everything the profile says lives in this file: the README text, the alt
// text, and every word and number drawn in assets/*.svg. Edit here, then run
//
//   npm run build
//
// The build refuses a string that will not fit its slot and names it, so a
// longer replacement fails loudly instead of being clipped on GitHub. Keep
// labels short; they are set in capitals with wide spacing.
//
// Wording follows the LinkedIn profile (Dec 2026). MAK client names stay out:
// that work is under NDA.

export const PERSON = {
  name: "Umer Farooq",
  role: "Solutions, Partner and Digital Lead",
  org: "MAK Technology",
  field: "AI & HPC infrastructure",
  // Each line is a list of runs. style: thin | heavy | accent
  headline: [
    [{ t: "The platform", style: "thin" }],
    [{ t: "under the AI", style: "heavy" }, { t: ".", style: "accent" }],
  ],
};

export const INTRO =
  "I build the systems underneath AI and HPC workloads: bare-metal clusters, " +
  "the schedulers and parallel storage that feed them, and the tenant isolation " +
  "that makes one GPU estate safe to sell to many customers. Since December 2026 " +
  "I have led solutions, partnerships and digital at MAK Technology: the bids, the " +
  "vendors behind them, and the company website, plus the AI-assisted tooling we " +
  "write proposals with.";

export const NOW = {
  since: "Since Dec 2026",
  title: ["Solutions,", "Partner and", "Digital Lead"],
  org: "MAK Technology",
  strands: [
    { letter: "S", name: "Solutions", text: "Pre-sales for AI and HPC bids. One won, RFQ to PO in 15 days." },
    { letter: "P", name: "Partners", text: "Technology partner and vendor alliances." },
    { letter: "D", name: "Digital", text: "maktechnology.com, rebuilt: 45 releases, about 1,400 tests." },
  ],
};

export const PREVIOUS = {
  when: "Jun to Dec 2026",
  title: "HPC & AI Infrastructure Engineer",
  org: "MAK Technology",
  note: "Client names withheld, NDA",
  feature: {
    kicker: "Multi-tenant GPU cloud",
    value: "5",
    label: "isolation layers",
    text: "Reference architectures, about 50 diagrams",
    // Top of the stack first.
    layers: ["Identity", "Network", "Quota", "GPU / MIG", "Data"],
  },
  rows: [
    { value: "15", label: "Control-plane tasks", text: "An HPC control plane: 9 modules over 4 host tiers. FastAPI, Celery, Redis, React." },
    { value: "5", label: "Day-2 runbooks", text: "Cert rotation, etcd backup, node replacement, staged upgrade and disaster recovery, all automated." },
    { value: "9", label: "Audit reports", text: "A nine-part security audit of the delivered platform." },
    { value: "14", label: "Handbook docs", text: "The Rafay GPU PaaS handbook, with 6 hands-on labs." },
  ],
  stack: { label: "Zero-touch provisioning", items: ["MAAS", "Warewulf", "Kubespray", "ArgoCD"] },
};

export const RESEARCH = {
  org: "FAST-NUCES",
  when: "Sep 2025 to Aug 2026",
  title: ["HPC & Quantum", "Software Engineer"],
  text: "Cirq-RAG: four agents write a quantum circuit, run it, and loop failures back until it passes. Q-Tensor: tensor-network simulation split across MPI, OpenMP and CUDA.",
  pipeline: { label: "Agent pipeline", agents: ["Designer", "Validator", "Optimizer", "Educator"] },
  hero: { value: "92", unit: "%", label: "Task success rate" },
  baseline: { value: "52%", label: "Single-pass baseline" },
  facts: [
    { value: "33%", label: "Gate depth saved" },
    { value: "20+", label: "Qubits simulated" },
  ],
};

export const CREDENTIALS = [
  { value: "100+", label: "Fiverr projects", text: "Level 2 seller, 98% satisfaction, 2023-24" },
  { value: "3rd", label: "Huawei ICT", text: "2025-26 national finals" },
  { value: "OCI", label: "Oracle certified", text: "Generative AI and AI Foundations" },
  { value: "BS", label: "Computer Science", text: "FAST-NUCES" },
];

// Rendered as markdown under the panels.
export const CODE = {
  lead: "Some of the work is public:",
  links: [
    { name: "QCanvas", url: "https://www.qcanvas.codes/" },
    { name: "Cirq-RAG", url: "https://github.com/Umer-Farooq-CS/Cirq-RAG-Code-Assistant" },
    { name: "Q-Tensor", url: "https://github.com/Umer-Farooq-CS/Q-Tensor" },
    { name: "the HPC reference architecture", url: "https://github.com/Umer-Farooq-CS/hpc-reference-architecture" },
  ],
  tail: "MAK client work is under NDA.",
};

export const CONTACT = [
  { name: "umerfarooqcs.me", url: "https://umerfarooqcs.me/" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/umer-farooq-cs/" },
  { name: "GitLab", url: "https://gitlab.com/Umer-Farooq-CS" },
  { name: "umerfarooqcs0891@gmail.com", url: "mailto:umerfarooqcs0891@gmail.com" },
];
