import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ExigePermissao } from "@/components/Permissao";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getDataDeReferencia, getPlanos } from "@/lib/api";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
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
  const dados = await Promise.all([getPlanos(), getDataDeReferencia(), buscarPerfilAtual()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível abrir a importação." />;
  const [planos, hoje, perfil] = dados;
  return (
    <Assistente
      planos={planos.map((p) => ({ id: p.id, nome: p.nome }))}
      hoje={hoje}
      podeDesfazer={pode(perfil, "desfazer_importacao")}
    />
  );
}
