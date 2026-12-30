import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getEscolaAtual } from "@/lib/api";
import { VoltarAsConfiguracoes } from "../Voltar";
import { Formulario } from "./Formulario";

export const metadata: Metadata = { title: "Dados da escola" };

export default function EscolaPage() {
  return (
    <>
      <VoltarAsConfiguracoes />
      <PageHeader titulo="Dados da escola" />
      <Suspense fallback={<Esqueleto />}>
        <Conteudo />
      </Suspense>
    </>
  );
}

async function Conteudo() {
  const escola = await getEscolaAtual().catch(() => null);
  if (!escola) return <ErroAoCarregar mensagem="Não foi possível carregar a escola." />;
  return <Formulario key={escola.id} escola={escola} />;
}
