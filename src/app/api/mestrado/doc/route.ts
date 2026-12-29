import { NextResponse } from "next/server";
import { DISSERTACAO_TITLE } from "@/lib/mestrado-storage";

const DOC_EXPORT_TXT_URL =
  "https://docs.google.com/document/d/15rAL3zSRvkj7ZQIbJr5dWEr9G6Oo7X5N/export?format=txt";

function extractSections(text: string): string[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const sections: string[] = [];

  for (const line of lines) {
    if (!line || line.length > 90) continue;
    if (
      /^\d+(\.\d+)*\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(line) ||
      /^(RESUMO|ABSTRACT|INTRODUÇÃO|CAPÍTULO|METODOLOGIA|RESULTADOS|CONCLUSÃO|REFERÊNCIAS)/i.test(
        line
      )
    ) {
      if (!sections.includes(line)) {
        sections.push(line);
      }
    }
  }

  return sections.slice(0, 30);
}

export async function GET() {
  try {
    const response = await fetch(DOC_EXPORT_TXT_URL, { cache: "no-store" });
    const text = await response.text();
    const contentType = response.headers.get("content-type") ?? "";

    if (
      !response.ok ||
      contentType.includes("text/html") ||
      text.trimStart().startsWith("<!DOCTYPE html")
    ) {
      return NextResponse.json(
        {
          error:
            "Documento privado ou sem permissão de leitura pública. Compartilhe como 'Qualquer pessoa com o link (Leitor)'.",
        },
        { status: 403 }
      );
    }

    const cleanedText = text.replace(/^\uFEFF/, "").trim();
    const words = cleanedText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const estimatedPages = Math.max(1, Math.round(wordCount / 300));
    const sections = extractSections(cleanedText);

    return NextResponse.json({
      title: DISSERTACAO_TITLE,
      content: cleanedText,
      wordCount,
      estimatedPages,
      sections,
      syncedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível buscar a dissertação no Google Docs no momento." },
      { status: 502 }
    );
  }
}
