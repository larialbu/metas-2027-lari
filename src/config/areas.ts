export type AreaIconName =
  | "sparkles"
  | "send"
  | "graduation-cap"
  | "cpu"
  | "calendar-clock"
  | "building-2"
  | "plane"
  | "briefcase"
  | "languages"
  | "home"
  | "users";

export interface AreaMeta2027 {
  slug: string;
  title: string;
  shortLabel: string;
  summary: string;
  icon: AreaIconName;
  placeholderHint: string;
}

const DEFAULT_PLACEHOLDER_HINT =
  "Estrutura inicial pronta. Os blocos e ferramentas desta aba serão definidos na próxima etapa.";

const AREAS_2027: readonly AreaMeta2027[] = [
  {
    slug: "criar-conteudo-grana",
    title: "Criar conteúdo",
    shortLabel: "Conteúdo",
    summary: "Produção de conteúdo, planejamento mensal de postagens e acompanhamento de entregas em 2027.",
    icon: "sparkles",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "automacao-dm",
    title: "Automação DM",
    shortLabel: "Automação DM",
    summary: "Respostas automáticas por DM no Instagram para comentários em posts e Reels via Meta Graph API.",
    icon: "send",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "mestrado",
    title: "Mestrado (finalizar)",
    shortLabel: "Mestrado",
    summary: "Foco total na conclusão, entregas pendentes e defesa do mestrado.",
    icon: "graduation-cap",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "pos-ia-projetos",
    title: "Estudos",
    shortLabel: "Estudos",
    summary: "Trilhas de estudos em IA Aplicada, Arquitetura Full Stack e projetos práticos.",
    icon: "cpu",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "rfec",
    title: "RFEC (investir tempo — retomada julho)",
    shortLabel: "RFEC (julho)",
    summary: "Planejamento e dedicação de tempo para a retomada do RFEC a partir de julho de 2027.",
    icon: "calendar-clock",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "projeto-prefeitura",
    title: "Projetos / Vendas",
    shortLabel: "Projetos / Vendas",
    summary: "Trabalhos realizados, freelas e vendas integrados automaticamente ao Financeiro.",
    icon: "building-2",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "viagens",
    title: "Viajar de avião + viagens",
    shortLabel: "Viagens",
    summary: "Roteiros, desejos de viagem, passagens e preparação para viajar de avião em 2027.",
    icon: "plane",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "bbts",
    title: "BBTS (dar gás)",
    shortLabel: "BBTS",
    summary: "Prioridades, entregas e evolução profissional dentro da BBTS ao longo de 2027.",
    icon: "briefcase",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "ingles",
    title: "Inglês (investir estudos)",
    shortLabel: "Inglês",
    summary: "Rotina de estudos, prática e metas de evolução no inglês.",
    icon: "languages",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "apt-setup",
    title: "Arrumar o apt + setup",
    shortLabel: "Apt + setup",
    summary: "Melhorias no apartamento e organização do setup de trabalho e estudos.",
    icon: "home",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
  {
    slug: "geg",
    title: "GEG",
    shortLabel: "GEG",
    summary: "Ações, projetos e participação ligados ao GEG em 2027.",
    icon: "users",
    placeholderHint: DEFAULT_PLACEHOLDER_HINT,
  },
];

/** Returns all 10 ordered 2027 focus areas. */
export function getAllAreas(): readonly AreaMeta2027[] {
  return AREAS_2027;
}

/** Finds a single 2027 focus area by its URL slug. */
export function getAreaBySlug(slug: string): AreaMeta2027 | undefined {
  return AREAS_2027.find((area) => area.slug === slug);
}

export interface NavigationSubgroupItem {
  id: string;
  label: string;
  shortLabel: string;
  summary: string;
  href: string;
  icon: AreaIconName | "wallet";
  enabled: boolean;
}

export interface NavigationSubgroup {
  id: string;
  title: string;
  items: NavigationSubgroupItem[];
}

const ENABLED_AREA_SLUGS = new Set([
  "criar-conteudo-grana",
  "automacao-dm",
  "geg",
  "projeto-prefeitura",
  "pos-ia-projetos",
  "viagens",
  "apt-setup",
  "mestrado",
  "ingles",
]);

function areaToNavItem(slug: string): NavigationSubgroupItem {
  const area = getAreaBySlug(slug);
  if (!area) {
    throw new Error(`Area slug not found: ${slug}`);
  }
  return {
    id: area.slug,
    label: area.title,
    shortLabel: area.shortLabel,
    summary: area.summary,
    href: `/areas/${area.slug}`,
    icon: area.icon,
    enabled: ENABLED_AREA_SLUGS.has(area.slug),
  };
}

/** Returns the 2027 areas and Financeiro organized into thematic subgroups. */
export function getNavigationSubgroups(): NavigationSubgroup[] {
  return [
    {
      id: "trabalho-projetos",
      title: "Trabalho & Projetos",
      items: [
        areaToNavItem("criar-conteudo-grana"),
        areaToNavItem("automacao-dm"),
        areaToNavItem("projeto-prefeitura"),
      ],
    },
    {
      id: "estudos-formacao",
      title: "Estudos & Formação",
      items: [
        areaToNavItem("mestrado"),
        areaToNavItem("pos-ia-projetos"),
        areaToNavItem("ingles"),
      ],
    },
    {
      id: "pessoal",
      title: "Pessoal",
      items: [
        areaToNavItem("apt-setup"),
        areaToNavItem("viagens"),
        {
          id: "financeiro",
          label: "Financeiro",
          shortLabel: "Financeiro",
          summary: "Controle anual de receitas, despesas, cartões, investimentos e balanço mensal.",
          href: "/financeiro",
          icon: "wallet",
          enabled: true,
        },
      ],
    },
    {
      id: "comunidades-eventos",
      title: "Comunidades & Eventos",
      items: [areaToNavItem("geg"), areaToNavItem("rfec")],
    },
  ];
}
