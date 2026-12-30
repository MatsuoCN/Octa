import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getFormasAceitas } from "@/lib/api";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { VoltarAoAdministrativo } from "../Voltar";
import { Chaves } from "./Chaves";

export const metadata: Metadata = { title: "Métodos de pagamento" };

export default function PagamentosPage() {
  return (
    <>
      <VoltarAoAdministrativo />
      <PageHeader titulo="Métodos de pagamento" descricao="Forma desligada some do lançamento de pagamento e da matrícula." />
      <Suspense fallback={<Esqueleto />}>
        <Conteudo />
      </Suspense>
    </>
  );
}

async function Conteudo() {
  const dados = await Promise.all([getFormasAceitas(), buscarPerfilAtual()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar as formas de pagamento." />;
  return <Chaves formas={dados[0]} podeMudar={pode(dados[1], "configurar_modalidades")} />;
}
