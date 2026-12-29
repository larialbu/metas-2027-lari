import { NextResponse } from "next/server";
import { parseInglesDocText } from "@/lib/ingles-storage";

const INGLES_DOC_TXT_URL =
  "https://docs.google.com/document/d/182RQh9o3LJVp1COI_kCjn_yOByZcN4gULlNzajs0KlQ/export?format=txt";

export async function GET() {
  try {
    const response = await fetch(INGLES_DOC_TXT_URL, { cache: "no-store" });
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

    const parsed = parseInglesDocText(text);
    return NextResponse.json({
      title: parsed.title,
      months: parsed.months,
      rawContent: text.replace(/^\uFEFF/, "").trim(),
      syncedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível carregar os estudos de inglês do Google Docs." },
      { status: 502 }
    );
  }
}
