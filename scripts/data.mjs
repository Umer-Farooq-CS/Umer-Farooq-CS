// Everything the profile says lives in this file: the README text, the alt
// text, and every word and number drawn in assets/*.svg. Edit here, then run
//
//   npm run build
//
// The build refuses a string that will not fit its slot and names it, so a
// longer replacement fails loudly instead of being clipped on GitHub.
//
// Wording follows the LinkedIn profile (Dec 2026). MAK client names stay out:
// that work is under NDA.

// Figure 1: who, and the current role.
export const HEADER = {
  title: "Umer Farooq.",
  stand:
    "I build the systems underneath AI and HPC workloads: bare-metal clusters, the " +
    "schedulers and parallel storage that feed them, and the tenant isolation that " +
    "makes one GPU estate safe to sell to many customers.",
  band: {
    kicker: "MAK, since Dec 2026",
    name: "Solutions, Partner and Digital Lead",
    cells: [
      { title: "Solutions", text: "Solution design and pre-sales for AI and HPC infrastructure bids." },
      { title: "Partners", text: "Technology partner and vendor alliances." },
      { title: "Digital", text: "MAK's digital presence, maktechnology.com included." },
    ],
  },
};

// Figure 2: the infrastructure role, drawn as the stack it built.
// Bands run top to bottom; the numbers count up from the metal.
export const STACK = {
  title: "Infrastructure engineering.",
  stand:
    "HPC & AI Infrastructure Engineer at MAK Technology, June to December 2026. " +
    "Bare metal at the bottom, the tenant platform at the top. Client names stay under NDA.",
  bands: [
    {
      kicker: "Tenant platform",
      name: "GPU cloud",
      cells: [
        { title: "Reference architectures", tag: "5 layers", text: "Multi-tenant GPU cloud with five-layer isolation, in about 50 diagrams." },
        { title: "Rafay GPU PaaS", tag: "14 docs", text: "The operations handbook, with 6 hands-on labs." },
      ],
    },
    {
      kicker: "Control plane",
      name: "Orchestration",
      cells: [
        { title: "HPC control plane", tag: "15 tasks", text: "9 modules over 4 host tiers. FastAPI, Celery, Redis and React." },
        { title: "Security audit", tag: "9 parts", text: "A nine-part review of the delivered platform." },
      ],
    },
    {
      kicker: "Day 2",
      name: "Operations",
      cells: [
        { title: "Runbooks as automation", tag: "5 runbooks", text: "Cert rotation, etcd backup, node replacement, staged upgrade and disaster recovery." },
      ],
    },
    {
      kicker: "Zero touch",
      name: "Provisioning",
      cells: [
        { title: "MAAS", text: "Bare-metal provisioning" },
        { title: "Warewulf", text: "Diskless node images" },
        { title: "Kubespray", text: "Kubernetes bootstrap" },
        { title: "ArgoCD", text: "GitOps delivery" },
      ],
    },
  ],
};

// Figure 3: research before MAK, and the earlier record beside it.
export const BEFORE = {
  title: "Before MAK.",
  stand: "HPC & Quantum Software Engineer at FAST-NUCES from September 2025 to August 2026, and the record before that.",
  result: {
    kicker: "Cirq-RAG task success rate",
    agents: ["Designer", "Validator", "Optimizer", "Educator"],
    bars: [
      { label: "Four agents, with retry", value: 92 },
      { label: "Single pass", value: 52, baseline: true },
    ],
    note: "Same model, same knowledge base. Gate depth down 33%.",
  },
  cells: [
    { title: "Q-Tensor", tag: "20+ qubits", text: "Tensor-network simulation on MPI, OpenMP and CUDA." },
    { title: "QCanvas", tag: "3 SDKs", text: "Cirq, Qiskit and PennyLane behind one interface." },
  ],
  earlier: {
    kicker: "Earlier",
    items: [
      { title: "100+ projects", text: "Fiverr Level 2 seller, 98% satisfaction, 2023-24" },
      { title: "3rd place", text: "Huawei ICT Competition 2025-26, national finals" },
      { title: "OCI certified", text: "Generative AI and AI Foundations" },
      { title: "BS Computer Science", text: "FAST-NUCES" },
    ],
  },
  key: [
    { label: "Multi-agent pipeline", swatch: "accent" },
    { label: "Single-pass baseline", swatch: "warn" },
  ],
};

// Rendered as markdown under the figures.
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
