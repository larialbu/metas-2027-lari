import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidade — Laricode 2027 DM",
  description: "Política de privacidade e uso de dados do aplicativo Laricode 2027 DM.",
};

export default function PrivacidadePage() {
  return (
    <main className="mx-auto max-w-2xl space-y-6 px-6 py-12 text-[#141923]">
      <header className="space-y-2 border-b border-[#e4dfd4] pb-5">
        <p className="font-mono text-xs text-[#78808f]">metas.laricode // privacidade</p>
        <h1 className="text-3xl font-bold tracking-[-0.03em]">
          Política de Privacidade
        </h1>
        <p className="text-sm text-[#525a69]">
          Última atualização: 29 de dezembro de 2026
        </p>
      </header>

      <section className="space-y-3 text-sm leading-relaxed text-[#525a69]">
        <h2 className="text-base font-bold text-[#141923]">1. Dados coletados</h2>
        <p>
          O aplicativo <strong>Laricode 2027 DM</strong> utiliza a API oficial do Instagram
          (Meta Platform) exclusivamente para ler comentários em publicações da conta{" "}
          <code>@lari.devcode</code> e enviar respostas automáticas via Mensagem Direta (DM)
          solicitadas pelo próprio usuário ao comentar uma palavra-chave.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[#525a69]">
        <h2 className="text-base font-bold text-[#141923]">2. Uso e armazenamento</h2>
        <p>
          Os registros de envio (nome de usuário, texto do comentário gatilho e status da
          entrega) são armazenados apenas para histórico operacional e controle de automações
          da criadora, nunca sendo vendidos, compartilhados ou utilizados para fins de
          publicidade de terceiros.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[#525a69]">
        <h2 className="text-base font-bold text-[#141923]">3. Exclusão de dados e contato</h2>
        <p>
          Qualquer usuário pode solicitar a remoção de seus registros de interação a qualquer
          momento enviando um e-mail para{" "}
          <a
            href="mailto:contato.lari.devcode@gmail.com"
            className="font-medium text-[#2455ff] underline"
          >
            contato.lari.devcode@gmail.com
          </a>
          .
        </p>
      </section>
    </main>
  );
}
