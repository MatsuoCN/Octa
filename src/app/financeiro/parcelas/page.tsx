import type { Metadata } from "next";
import { Suspense } from "react";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getAlunos, getParcelas } from "@/lib/api";
import { SITUACOES } from "@/lib/financeiro";
import { Parcelas } from "./Parcelas";

export const metadata: Metadata = { title: "Parcelas" };

export default function ParcelasPage({ searchParams }: PageProps<"/financeiro/parcelas">) {
  return (
    <Suspense fallback={<Esqueleto formato="tabela" quantos={6} />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}

async function buscar() {
  try {
    const [parcelas, alunos] = await Promise.all([getParcelas(), getAlunos()]);
    const nomes = new Map(alunos.map((a) => [a.id, a.nome]));
    return parcelas.flatMap((p) => (nomes.has(p.alunoId) ? [{ ...p, alunoNome: nomes.get(p.alunoId)! }] : []));
  } catch {
    return null;
  }
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/financeiro/parcelas">["searchParams"] }) {
  const { situacao } = await searchParams;
  const linhas = await buscar();
  if (!linhas) return <ErroAoCarregar mensagem="Não foi possível carregar as parcelas." />;
  const inicial = typeof situacao === "string" && situacao in SITUACOES ? situacao : "";
  return <Parcelas key={inicial} parcelas={linhas} situacaoInicial={inicial} />;
}
