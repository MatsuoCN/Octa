import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ExigePermissao } from "@/components/Permissao";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getPlanos } from "@/lib/api";
import { VoltarAsConfiguracoes } from "../Voltar";
import { Assistente } from "./Assistente";

export const metadata: Metadata = { title: "Importar dados" };

export default function ImportarPage() {
  return (
    <ExigePermissao acao="importar_dados">
      <VoltarAsConfiguracoes />
      <PageHeader titulo="Importar da NextFit" descricao="Cinco passos. Nada é gravado antes do último." />
      <Suspense fallback={<Esqueleto />}>
        <Conteudo />
      </Suspense>
    </ExigePermissao>
  );
}

async function Conteudo() {
  const dados = await getPlanos().catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível abrir a importação." />;
  return <Assistente planos={dados.map((p) => ({ id: p.id, nome: p.nome }))} />;
}
