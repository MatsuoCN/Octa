import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { PageHeader } from "@/components/PageHeader";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getLotes } from "@/lib/api";
import { formatarData } from "@/lib/formatadores";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { Desfazer } from "../importar/Desfazer";
import { VoltarAsConfiguracoes } from "../Voltar";

export const metadata: Metadata = { title: "Histórico de importações" };

export default function ImportacoesPage() {
  return (
    <>
      <VoltarAsConfiguracoes />
      <PageHeader titulo="Histórico de importações" />
      <Suspense fallback={<Esqueleto />}>
        <Conteudo />
      </Suspense>
    </>
  );
}

async function Conteudo() {
  await connection();
  const dados = await Promise.all([getLotes(), buscarPerfilAtual()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar o histórico." />;
  const [lotes, perfil] = dados;
  if (lotes.length === 0) return <p className="mt-4 text-muted">Nenhuma importação ainda.</p>;
  return (
    <ul className="mt-4 flex max-w-2xl flex-col gap-2">
      {lotes.map((l) => {
        const q = l.quantidades;
        return (
          <li key={l.id} className="rounded-xl border border-line bg-surface">
            <details>
              <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-3 px-4 py-3">
                <span className="font-semibold">Lote {l.numero}</span>
                <span className="flex-1 text-sm text-muted">
                  {formatarData(l.data)} · {l.por} · {l.origem === "nextfit" ? "NextFit" : "Planilha genérica"} · {q.alunos} alunos
                </span>
                <span className={`text-sm font-semibold ${l.desfeito ? "text-muted" : "text-ok"}`}>{l.desfeito ? "Desfeito" : "Importado"}</span>
              </summary>
              <div className="flex flex-col gap-3 border-t border-line px-4 py-3 text-sm">
                <p>
                  {q.alunos} alunos · {q.vinculos} vínculos · {q.planos} planos novos · {q.contratos} contratos · {q.parcelas} parcelas ·{" "}
                  {q.ignorados} ignorados
                </p>
                {!l.desfeito && l.noPrazo && pode(perfil, "desfazer_importacao") && <Desfazer loteId={l.id} />}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
