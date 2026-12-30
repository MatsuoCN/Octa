import type { Metadata } from "next";
import { Suspense } from "react";
import { ListaDeItens } from "@/components/ListaDeItens";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getServicosDoAluno } from "@/lib/api";

export const metadata: Metadata = { title: "Serviços do aluno" };

export default function ServicosPage({ params }: PageProps<"/alunos/[id]/servicos">) {
  return (
    <Suspense fallback={<Esqueleto />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: PageProps<"/alunos/[id]/servicos">["params"] }) {
  const { id } = await params;
  const itens = await getServicosDoAluno(id).catch(() => null);
  if (!itens) return <ErroAoCarregar mensagem="Não foi possível carregar." />;
  return <ListaDeItens itens={itens} vazio="Nenhum serviço contratado." />;
}
