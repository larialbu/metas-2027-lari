import Link from "next/link";

export default function NotFoundPage() {
  return (
    <section className="space-y-4 py-12">
      <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#141923]">
        Área não encontrada
      </h1>
      <p className="text-sm text-[#525a69]">
        O endereço acessado não corresponde a nenhuma das 10 frentes de 2027.
      </p>
      <Link
        href="/"
        className="inline-flex items-center rounded-xl border border-[#e4dfd4] bg-white px-4 py-2 text-sm font-medium text-[#141923] transition-colors hover:border-[#2455ff] hover:text-[#2455ff]"
      >
        Ir para Visão Geral 2027
      </Link>
    </section>
  );
}
