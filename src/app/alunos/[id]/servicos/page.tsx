import type { Metadata } from "next";
import { Suspense } from "react";
import { ListaDeItens } from "@/components/ListaDeItens";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getCadastro, getServicosDoAluno } from "@/lib/api";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { Adicionar } from "./Adicionar";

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
  const dados = await Promise.all([getServicosDoAluno(id), getCadastro("servicos"), buscarPerfilAtual()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar." />;
  const [itens, catalogo, perfil] = dados;
  return (
    <div className="flex flex-col gap-4">
      {pode(perfil, "editar_aluno") && (
        <Adicionar alunoId={id} opcoes={catalogo.filter((s) => s.ativo !== false).map((s) => ({ valor: s.id, rotulo: String(s.nome) }))} />
      )}
      <ListaDeItens itens={itens} vazio="Nenhum serviço contratado." />
    </div>
  );
}
