import type { Metadata } from "next";
import { Suspense } from "react";
import { EditorDeModelo } from "@/components/EditorDeModelo";
import { PageHeader } from "@/components/PageHeader";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getTemplates } from "@/lib/api";
import { CAMPOS_MENSAGEM } from "@/lib/modeloContrato";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { buscarExemplos } from "../exemplos";
import { VoltarAoAdministrativo } from "../Voltar";
import { salvarModelo } from "./actions";

export const metadata: Metadata = { title: "Templates de mensagem" };

export default function TemplatesPage() {
  return (
    <>
      <VoltarAoAdministrativo />
      <PageHeader titulo="Templates de mensagem" descricao="Mensagens de WhatsApp com o jeito da escola. A cobrança usa o modelo de Cobrança." />
      <Suspense fallback={<Esqueleto />}>
        <Conteudo />
      </Suspense>
    </>
  );
}

async function Conteudo() {
  const dados = await Promise.all([getTemplates(), buscarExemplos(), buscarPerfilAtual()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar os modelos." />;
  const [modelos, exemplos, perfil] = dados;
  return <EditorDeModelo modelos={modelos} campos={CAMPOS_MENSAGEM} exemplos={exemplos} salvar={salvarModelo} podeMudar={pode(perfil, "configurar_modalidades")} />;
}
