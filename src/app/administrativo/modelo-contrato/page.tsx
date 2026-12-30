import type { Metadata } from "next";
import { Suspense } from "react";
import { EditorDeModelo } from "@/components/EditorDeModelo";
import { PageHeader } from "@/components/PageHeader";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getModelosContrato } from "@/lib/api";
import { CAMPOS_CONTRATO } from "@/lib/modeloContrato";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { buscarExemplos } from "../exemplos";
import { VoltarAoAdministrativo } from "../Voltar";
import { salvarModelo } from "./actions";

export const metadata: Metadata = { title: "Contratos: modelo do contrato" };

export default function ModeloContratoPage() {
  return (
    <>
      <VoltarAoAdministrativo />
      <PageHeader titulo="Contratos: modelo do contrato" descricao="O texto que o aluno assina, preenchido sozinho." />
      <Suspense fallback={<Esqueleto />}>
        <Conteudo />
      </Suspense>
    </>
  );
}

async function Conteudo() {
  const dados = await Promise.all([getModelosContrato(), buscarExemplos(), buscarPerfilAtual()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar os modelos." />;
  const [modelos, exemplos, perfil] = dados;
  return <EditorDeModelo modelos={modelos} campos={CAMPOS_CONTRATO} exemplos={exemplos} salvar={salvarModelo} podeMudar={pode(perfil, "configurar_modalidades")} />;
}
