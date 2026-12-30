import { Suspense, type ReactNode } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getAjustes, getEscolaAtual } from "@/lib/api";
import type { Ajustes } from "@/types";
import { VoltarAsConfiguracoes } from "./Voltar";

export function TelaDeAjustes({ titulo, children }: { titulo: string; children: (ajustes: Ajustes, escolaId: string) => ReactNode }) {
  return (
    <>
      <VoltarAsConfiguracoes />
      <PageHeader titulo={titulo} />
      <Suspense fallback={<Esqueleto />}>
        <Conteudo>{children}</Conteudo>
      </Suspense>
    </>
  );
}

async function Conteudo({ children }: { children: (ajustes: Ajustes, escolaId: string) => ReactNode }) {
  const dados = await Promise.all([getAjustes(), getEscolaAtual()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar os ajustes." />;
  return <>{children(dados[0], dados[1].id)}</>;
}
