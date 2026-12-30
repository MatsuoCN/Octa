import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { SemAcesso } from "@/components/Permissao";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getCadastro } from "@/lib/api";
import { CADASTROS } from "@/lib/cadastros";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { VoltarAoAdministrativo } from "../Voltar";
import { buscarOpcoes } from "./opcoes";
import { TelaCadastro } from "./TelaCadastro";

export const metadata: Metadata = { title: "Cadastro" };

export default function CadastroPage({ params }: PageProps<"/administrativo/[cadastro]">) {
  return (
    <>
      <VoltarAoAdministrativo />
      <Suspense fallback={<Esqueleto />}>
        <Conteudo params={params} />
      </Suspense>
    </>
  );
}

async function Conteudo({ params }: { params: PageProps<"/administrativo/[cadastro]">["params"] }) {
  const { cadastro: nome } = await params;
  const cadastro = CADASTROS[nome];
  if (!cadastro) notFound();
  const dados = await Promise.all([getCadastro(nome), buscarOpcoes(nome), buscarPerfilAtual()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar o cadastro." />;
  const [itens, opcoes, perfil] = dados;
  if (cadastro.restrito && !pode(perfil, cadastro.permissao)) return <SemAcesso />;
  return (
    <>
      <PageHeader titulo={cadastro.titulo} descricao={cadastro.descricao} />
      <TelaCadastro nome={nome} itens={itens} opcoes={opcoes} podeMudar={pode(perfil, cadastro.permissao)} />
    </>
  );
}
