import type { Metadata } from "next";
import { Suspense } from "react";
import { ListaDeItens } from "@/components/ListaDeItens";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getVendasDoAluno } from "@/lib/api";

export const metadata: Metadata = { title: "Vendas do aluno" };

export default function VendasPage({ params }: PageProps<"/alunos/[id]/vendas">) {
  return (
    <Suspense fallback={<Esqueleto />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: PageProps<"/alunos/[id]/vendas">["params"] }) {
  const { id } = await params;
  const itens = await getVendasDoAluno(id).catch(() => null);
  if (!itens) return <ErroAoCarregar mensagem="Não foi possível carregar." />;
  return <ListaDeItens itens={itens} vazio="Nenhuma venda avulsa." />;
}
