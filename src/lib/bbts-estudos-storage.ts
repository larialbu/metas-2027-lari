import type {
  BbtsProject,
  StudyProjectItem,
  StudyTrackPhase,
  StudyTrackTopic,
} from "@/types/bbts-estudos";
import { scheduleTabSync } from "./sheets-client-sync";

export const BBTS_PROJECTS_STORAGE_KEY = "metas2027:bbts-projects:v1";
export const STUDY_TRACKS_STORAGE_KEY = "metas2027:study-tracks:v2";
export const STUDY_PROJECTS_STORAGE_KEY = "metas2027:study-projects:v1";

function toTopics(phaseId: string, items: string[]): StudyTrackTopic[] {
  return items.map((text, idx) => ({
    id: `${phaseId}-t${idx + 1}`,
    text,
    done: false,
  }));
}

export function createDefaultBbtsProjects(): BbtsProject[] {
  return [
    {
      id: "bbts-ia-hub",
      name: "IA Hub",
      notes: "",
      nextSteps: [],
      isCustom: false,
    },
    {
      id: "bbts-sigov",
      name: "SIGOV",
      notes: "",
      nextSteps: [],
      isCustom: false,
    },
  ];
}

export function loadBbtsProjects(): BbtsProject[] {
  if (typeof window === "undefined") return createDefaultBbtsProjects();
  try {
    const raw = window.localStorage.getItem(BBTS_PROJECTS_STORAGE_KEY);
    if (!raw) return createDefaultBbtsProjects();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as BbtsProject[])
      : createDefaultBbtsProjects();
  } catch {
    return createDefaultBbtsProjects();
  }
}

export function saveBbtsProjects(projects: BbtsProject[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BBTS_PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage errors
  }
}

/** Complete AI & Full Stack study tracks based on https://www.laricode.com/ roadmap. */
export function createDefaultStudyTracks(): StudyTrackPhase[] {
  return [
    {
      id: "ia-1",
      track: "ia",
      phase: "Fase 01",
      title: "LLMs, Harness, Context Engineering & Spec-Driven Development",
      description:
        "Fundamentos de LLMs, desenho de Harness, engenharia de contexto avançada com Rules, Skills, MCPs e desenvolvimento orientado a especificações.",
      topics: toTopics("ia-1", [
        "Visão de mercado em IA e fundamentos de LLMs (tokens, janela de contexto, tool calling)",
        "Harness e Context Engineering para alta precisão em prompts",
        "Criação e padronização de Rules, Skills e MCPs",
        "Spec-Driven Development (PRD → TechSpec → Tasks → QA) e orquestração com Mastra",
        "Structured Outputs (JSON Schema / Zod) e Function Calling confiável",
      ]),
      stack: ["LLM", "Harness", "Context Engineering", "Rules", "Skills", "MCPs", "SDD", "Mastra"],
      notes: "",
    },
    {
      id: "ia-2",
      track: "ia",
      phase: "Fase 02",
      title: "Agentes Autônomos, Multi-Agentes & Protocolo MCP",
      description:
        "Arquitetura e implementação de agentes capazes de planejar, raciocinar e executar fluxos ponta a ponta conectados a ferramentas e sistemas reais.",
      topics: toTopics("ia-2", [
        "Arquitetura de Agentes Autônomos com loops de execução e memória",
        "Padrões Multi-Agentes (supervisor, handoff, roteamento e paralelismo)",
        "Servidores MCP (Tools, Resources e Prompts) em sistemas reais",
        "Segurança em Agentes: guardrails, sandboxing e human-in-the-loop",
        "Integração de agentes em esteiras corporativas de engenharia",
      ]),
      stack: ["Agentes Autônomos", "Multi-Agentes", "Mastra", "MCPs", "Guardrails"],
      notes: "",
    },
    {
      id: "ia-3",
      track: "ia",
      phase: "Fase 03",
      title: "RAG Avançado, Second Brain & Bancos Vetoriais",
      description:
        "Pipelines avançados de Retrieval-Augmented Generation (RAG), busca híbrida e sistemas de Second Brain para gestão inteligente de conhecimento.",
      topics: toTopics("ia-3", [
        "Embeddings, chunking estratégico e indexação de documentos (PDF, Markdown, código)",
        "Busca híbrida (vetorial + BM25/keyword) e Re-ranking",
        "Arquitetura de Second Brain assistido por IA para gestão de conhecimento",
        "GraphRAG e memória de longo prazo para assistentes",
      ]),
      stack: ["RAG", "Second Brain", "Vector DBs", "Hybrid Search", "GraphRAG"],
      notes: "",
    },
    {
      id: "ia-4",
      track: "ia",
      phase: "Fase 04",
      title: "Evals, Observabilidade, Custos & Fine-Tuning",
      description:
        "Qualidade contínua, tracing em produção, otimização de latência/custos e critérios técnicos para Fine-Tuning.",
      topics: toTopics("ia-4", [
        "Frameworks de Evals e testes automatizados (LLM-as-a-judge e métricas)",
        "Observabilidade, tracing de chamadas e debugging de agentes",
        "Otimização de latência, cache semântico e controle de custos de tokens",
        "Prompting vs RAG vs Fine-Tuning (LoRA / QLoRA)",
      ]),
      stack: ["Evals", "Observability", "Tracing", "Semantic Cache", "Fine-Tuning"],
      notes: "",
    },
    {
      id: "eng-1",
      track: "fullstack",
      phase: "Fase 01",
      title: "Micro Frontends, React, Next.js & Performance",
      description:
        "Desenvolvimento modular de alta escala com Micro Frontends, SSR/ISR, acessibilidade WCAG e design systems sustentáveis.",
      topics: toTopics("eng-1", [
        "Arquitetura de Micro Frontends com Webpack Module Federation",
        "Next.js App Router (Server Components, Server Actions, SSR/ISR)",
        "React moderno, TypeScript avançado e gerenciamento de estado",
        "Design Systems, Tailwind CSS e acessibilidade WCAG",
        "Core Web Vitals, otimização de bundle e caching no frontend",
      ]),
      stack: ["Next.js", "React", "Angular", "TypeScript", "Module Federation", "WCAG"],
      notes: "",
    },
    {
      id: "eng-2",
      track: "fullstack",
      phase: "Fase 02",
      title: "Microsserviços em NestJS, DDD & Clean Architecture",
      description:
        "Construção de microsserviços escaláveis em Node/TypeScript com NestJS, aplicando DDD, Clean Architecture, cache em Redis e mensageria.",
      topics: toTopics("eng-2", [
        "Arquitetura em camadas: Clean Architecture, Hexagonal e DDD",
        "Microsserviços em NestJS com resiliência (rate limit, circuit breaker, idempotência)",
        "Modelagem relacional, migrations e queries otimizadas em PostgreSQL",
        "Mensageria, filas assíncronas (BullMQ/RabbitMQ) e cache distribuído com Redis",
        "Autenticação e segurança de APIs (JWT, OAuth2, RBAC)",
      ]),
      stack: ["NestJS", "Node.js", "TypeScript", "PostgreSQL", "Redis", "Clean Arch"],
      notes: "",
    },
    {
      id: "eng-3",
      track: "fullstack",
      phase: "Fase 03",
      title: "Testes Automatizados & Qualidade de Software",
      description:
        "Estratégia completa de testes para garantir confiabilidade em entregas contínuas de frontend e backend.",
      topics: toTopics("eng-3", [
        "Testes unitários e de integração (Vitest / Jest / Testing Library)",
        "Testes E2E ponta a ponta com Playwright",
        "Contratos de API (OpenAPI/Swagger), mocks e testes determinísticos",
      ]),
      stack: ["Vitest", "Testing Library", "Playwright", "OpenAPI"],
      notes: "",
    },
    {
      id: "eng-4",
      track: "fullstack",
      phase: "Fase 04",
      title: "Contêineres, Kubernetes & Esteiras CI/CD",
      description:
        "Automação de deploys e entrega contínua com Docker, Kubernetes, Jenkins e ArgoCD para ambientes reprodutíveis.",
      topics: toTopics("eng-4", [
        "Contêineres Docker multi-stage otimizados para produção",
        "Orquestração de serviços em Kubernetes (Deployments, Services, Ingress)",
        "Pipelines CI/CD com Jenkins / GitHub Actions e GitOps com ArgoCD",
        "Logs estruturados, métricas e health checks em produção",
      ]),
      stack: ["Docker", "Kubernetes", "Jenkins", "ArgoCD", "GitHub Actions"],
      notes: "",
    },
  ];
}

export function loadStudyTracks(): StudyTrackPhase[] {
  if (typeof window === "undefined") return createDefaultStudyTracks();
  try {
    const raw = window.localStorage.getItem(STUDY_TRACKS_STORAGE_KEY);
    if (!raw) return createDefaultStudyTracks();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as StudyTrackPhase[])
      : createDefaultStudyTracks();
  } catch {
    return createDefaultStudyTracks();
  }
}

export function saveStudyTracks(phases: StudyTrackPhase[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STUDY_TRACKS_STORAGE_KEY, JSON.stringify(phases));
    scheduleTabSync("Estudos_Trilhas", phases);
  } catch {
    // Ignore storage errors
  }
}

export function createDefaultStudyProjects(): StudyProjectItem[] {
  return [
    {
      id: "proj-second-brain-rag",
      title: "Second Brain Pessoal com RAG Híbrido",
      description:
        "Indexar anotações de estudos, PDFs do mestrado e links técnicos com busca semântica + citações das fontes.",
      stack: "Next.js · Vector DB · RAG · TypeScript",
      status: "ideia",
      notes: "",
    },
    {
      id: "proj-mcp-server",
      title: "Servidor MCP Customizado para Produtividade",
      description:
        "Criar um servidor MCP expondo tools e resources próprios para integrar agentes de IA ao seu fluxo diário.",
      stack: "Node.js · MCP SDK · TypeScript",
      status: "ideia",
      notes: "",
    },
    {
      id: "proj-nestjs-ddd",
      title: "API de Eventos/Notificações em NestJS + Redis",
      description:
        "Microsserviço aplicando Clean Architecture, DDD, filas assíncronas com Redis e testes automatizados.",
      stack: "NestJS · PostgreSQL · Redis · Docker",
      status: "ideia",
      notes: "",
    },
    {
      id: "proj-evals-dashboard",
      title: "Painel de Evals e Observabilidade de Agentes",
      description:
        "Interface para rodar datasets de avaliação em prompts/agentes, comparar latência, custo e qualidade das respostas.",
      stack: "Next.js · Mastra · Evals · Tailwind",
      status: "ideia",
      notes: "",
    },
  ];
}

export function loadStudyProjects(): StudyProjectItem[] {
  if (typeof window === "undefined") return createDefaultStudyProjects();
  try {
    const raw = window.localStorage.getItem(STUDY_PROJECTS_STORAGE_KEY);
    if (!raw) return createDefaultStudyProjects();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as StudyProjectItem[])
      : createDefaultStudyProjects();
  } catch {
    return createDefaultStudyProjects();
  }
}

export function saveStudyProjects(projects: StudyProjectItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STUDY_PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    scheduleTabSync("Estudos_Projetos", projects);
  } catch {
    // Ignore storage errors
  }
}
