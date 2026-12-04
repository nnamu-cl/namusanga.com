// Site copy that is not Ghost content, in the template's own siteData.ts pattern. Everything a
// visitor reads in posts and pages, the navigation, titles and meta descriptions comes from Ghost;
// this file holds the home page sections (hero, stats, services, logos, resume) and fixed labels.
//
// Copy source: JobHunt repositioning CHANGELOG 2026-12-01, SITE COPY (branch
// reposition-ml-2026-12-01, theme/package.json defaults and theme/partials/*.hbs).
// No em or en dashes anywhere in this file.

// HOLD switches, both OFF until the owner answers CONFIRM 1 (Horne Scientific may be named) and
// CONFIRM 2 (abmm may be public and its write-up exists). Flip to true, commit, deploy.
export const holds = {
  showAbmm: false,
  showHorneScientific: false,
};

export const contactEmail = "hey@namusanga.com";
export const locationLine = "Kampala, Uganda · open to relocating · remote, UK hours";
export const resumeUrl = "/resume/nicholas_namusanga_cuda_kernel_engineer.pdf";
export const gpusUrl = "/gpus/";

export const socialLinks = [
  { label: "LinkedIn", url: "https://www.linkedin.com/in/nichwithn/", icon: "linkedin" },
  { label: "GitHub", url: "https://github.com/nnamu-cl", icon: "github" },
  // X is added from Ghost (Settings > General > Social accounts) when set.
];

export const heroData = {
  tagline: "GPU Kernel Engineer",
  title: "Hi! I'm Nicholas Namusanga.",
  statement: "I build and optimize CUDA kernels and GPU pipelines for machine learning and deep learning workloads.",
  sub: "P95 frame latency from 25.1 ms to 18.3 ms. Every kernel measured against the vendor library and the hardware ceiling.",
  abmmPrefix: "Tensor-core GEMM at 83% of cuBLAS. ",
  button: { title: "Let's talk", url: "/contact/" },
  portrait: "/img/portrait.jpg",
  stats: [
    { value: "26x", label: "QMC sampling speed-up" },
    { value: "-27%", label: "P95 frame latency, Blackwell" },
    { value: "10+", label: "Years of low-level C++" },
  ],
};

export const servicesData = [
  { number: "01", icon: "cpu", title: "CUDA kernels", description: "Custom kernels written by hand and tuned at the PTX and SASS level, for the hot path a library call cannot reach." },
  { number: "02", icon: "speedometer2", title: "Profiling", description: "Nsight Compute and Nsight Systems: stall reasons, occupancy, roofline position. The bottleneck named with evidence before any code changes." },
  { number: "03", icon: "grid-3x3-gap", title: "Memory-bound work", description: "Bytes per element priced up front: coalescing, data layout, fusion and the cache hierarchy, where most real workloads actually live." },
  { number: "04", icon: "camera-video", title: "Real-time video", description: "GPU stages inside live video pipelines: DeepStream compositing, per-frame latency budgets, P95 and jitter under load." },
  { number: "05", icon: "boxes", title: "Graphics and compute", description: "Vulkan compute and GPU-driven rendering, Slang and GLSL shaders, particle and simulation systems computed on the GPU." },
  { number: "06", icon: "arrow-repeat", title: "Porting and review", description: "CUDA to HIP/ROCm ports, code and PR review, and benchmark design that holds up when someone else re-runs it." },
];

export const clientsData = {
  heading: "Engineering for teams at",
  clients: [
    { name: "Jugo", logo: "/img/logo-jugo.jpg" },
    { name: "Union One", logo: "/img/logo-union-one.png" },
    { name: "NitroSpark AI", logo: null },
  ],
};

export interface ResumeEntry {
  date: string;
  title: string;
  link?: string;
  description: string;
  hold?: keyof typeof holds;
}

export const resumeData = {
  title: "Experience",
  title2: "Certifications",
  experiences: [
    {
      date: "Nov 2026 to present · Contract",
      title: "GPU Engineer @ Horne Scientific",
      description: "Performance review and kernel work on an incremental sparse-execution engine for scientific solvers. Profiler-led findings on host overhead against kernel time, and code review on the team's GPU repository.",
      hold: "showHorneScientific",
    },
    {
      date: "Mar 2026 to Sep 2026 · Contract",
      title: "Senior HPC Engineer @ Jugo",
      description: "Custom CUDA kernels for a live AI video inference pipeline on cloud GPUs. Built the GPU compositing stage that injects rendered frames into NVIDIA DeepStream, and cut P95 per-frame latency from 25.1 ms to 18.3 ms on RTX PRO 6000 Blackwell through Nsight-driven profiling.",
    },
    {
      date: "Jun 2024 to Apr 2026",
      title: "Co-founder & Technical Lead @ NitroSpark AI",
      description: "Built PSI Engine, a CUDA compute engine written from scratch in C++. A QMC sampling pipeline at 14.6 billion samples/s and 89% of DRAM bandwidth, 6.6x an idiomatic Thrust pipeline; an argon/neon solver at 1.3 billion electron moves/s and 52% of the measured FP32 FMA ceiling, 10x batched cuBLAS; hot kernels ported to H100 with TMA async copies and DSMEM.",
    },
    {
      date: "Aug 2018 to Aug 2024 · Contract",
      title: "GPU Systems Engineer @ Union One",
      description: "Delivered the GPU-resident render pipeline in C++ and Vulkan: effects computed on the GPU, eliminating per-frame CPU-to-GPU transfers and lifting P99 frame rate from 39 to 60 fps on 4K textures.",
    },
  ] as ResumeEntry[],
  certifications: [
    {
      date: "Nov 2026 · MITx",
      title: "Calculus 1A: Differentiation",
      description: "Single-variable differential calculus from MITx on edX. Credential b7f76292-4256-49ef-ab09-ee3946b85bbd.",
    },
    {
      date: "Apr 2026 · Johns Hopkins University",
      title: "GPU Programming",
      link: "https://www.coursera.org/account/accomplishments/records/JFDBV8V90LGJ",
      description: "Four-course specialization: CUDA kernels, the memory hierarchy, streams and concurrency, the CUDA libraries, and a capstone project.",
    },
    {
      date: "Nov 2025 · Anthropic",
      title: "Anthropic Certified API Developer",
      link: "https://verify.skilljar.com/c/aka9a6fbk8od",
      description: "Tool use, function-call orchestration and multi-step workflows on the Anthropic API.",
    },
  ] as ResumeEntry[],
  inProgress: "MITx 6.7960 Deep Learning and Generative Models, in progress, 2026.",
  stack: {
    date: "Stack",
    title: "What I work in",
    description: "CUDA · Tensor cores (mma.sync, wmma) · BF16 and FP32 mixed precision · GEMM kernels · PTX / SASS · Nsight Compute · Nsight Systems · Roofline analysis · C++ · cuBLAS · cuSPARSE · Hopper (TMA, DSMEM) · NVIDIA DeepStream · HIP / ROCm · Python",
  },
};

// External project card (no Ghost post yet): sits between the Ghost project posts and psiEngine.
// Point `url` at the series index once the First Principles posts are published in Ghost.
export const firstPrinciplesCard = {
  title: "First principles: deep learning claims reproduced and measured",
  category: "Deep learning",
  url: "https://github.com/nnamu-cl/first-principles-dl",
  image: "https://namusanga.com/content/images/2026/11/p1_layers_circles_w2.png",
  excerpt: "Five write-ups and the code behind them: what networks can represent, how they learn and why they generalize, each claim measured. Companion to MITx Deep Learning.",
};

// Work grid order: Ghost posts tagged Projects (newest first), then First principles, then
// psiEngine last.
export const workData = {
  projectsTag: "projects",
  lastSlug: "psiengine",
  homeLimit: 2,
  title: "Selected work",
  intro: "Every project ships with its numbers, the profiler evidence behind them and what the next step would be.",
  button: "View all work",
};

export const blogData = {
  title: "Writing",
  intro: "Project write-ups with the numbers and the Nsight evidence, and a GPU series on memory traffic, occupancy and SASS.",
  latestTitle: "Latest writing",
  latestButton: "All writing",
};

export const postCta = {
  title: "Have a kernel that should be faster?",
  text: "Remote GPU kernel and performance work, contract or full-time.",
  button: "Get in touch",
};

export const subscribeData = {
  text: "New write-ups by email: the kernel, the numbers, what Nsight said. One email per article.",
  success: "Check your inbox to confirm the subscription.",
  error: "That did not go through. Please try again.",
};

export const contactData = {
  title: "Get in touch",
  formNote: "Opens your mail app with the brief filled in, addressed to",
};
