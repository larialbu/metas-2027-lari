import { notFound } from "next/navigation";
import { AptSetupWorkspace } from "@/components/apt-setup/AptSetupWorkspace";
import { AreaPlaceholderView } from "@/components/AreaPlaceholderView";
import { AutomacaoDmWorkspace } from "@/components/automacao-dm/AutomacaoDmWorkspace";
import { BbtsWorkspace } from "@/components/bbts/BbtsWorkspace";
import { ContentAreaWorkspace } from "@/components/content-calendar/ContentAreaWorkspace";
import { EstudosWorkspace } from "@/components/estudos/EstudosWorkspace";
import { GegAreaWorkspace } from "@/components/geg/GegAreaWorkspace";
import { InglesWorkspace } from "@/components/ingles/InglesWorkspace";
import { MestradoWorkspace } from "@/components/mestrado/MestradoWorkspace";
import { ProjetosVendasWorkspace } from "@/components/projetos-vendas/ProjetosVendasWorkspace";
import { ViagensWorkspace } from "@/components/viagens/ViagensWorkspace";
import { getAreaBySlug } from "@/config/areas";

interface AreaPageProps {
  params: Promise<{ slug: string }>;
}

export default async function AreaPage({ params }: AreaPageProps) {
  const { slug } = await params;
  const area = getAreaBySlug(slug);

  if (!area) {
    notFound();
  }

  if (area.slug === "criar-conteudo-grana") {
    return <ContentAreaWorkspace area={area} />;
  }

  if (area.slug === "automacao-dm") {
    return <AutomacaoDmWorkspace area={area} />;
  }

  if (area.slug === "geg") {
    return <GegAreaWorkspace area={area} />;
  }

  if (area.slug === "bbts") {
    return <BbtsWorkspace area={area} />;
  }

  if (area.slug === "pos-ia-projetos") {
    return <EstudosWorkspace area={area} />;
  }

  if (area.slug === "viagens") {
    return <ViagensWorkspace area={area} />;
  }

  if (area.slug === "apt-setup") {
    return <AptSetupWorkspace area={area} />;
  }

  if (area.slug === "mestrado") {
    return <MestradoWorkspace area={area} />;
  }

  if (area.slug === "ingles") {
    return <InglesWorkspace area={area} />;
  }

  if (area.slug === "projeto-prefeitura") {
    return <ProjetosVendasWorkspace area={area} />;
  }

  return <AreaPlaceholderView area={area} />;
}
