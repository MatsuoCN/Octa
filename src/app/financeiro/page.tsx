import type { Metadata } from "next";
import { Suspense } from "react";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { buscarFinanceiroDaEscola } from "./dados";
import { VisaoGeral } from "./VisaoGeral";

export const metadata: Metadata = { title: "Financeiro" };

export default function VisaoGeralPage() {
  return (
    <Suspense fallback={<Esqueleto formato="cards" />}>
      <Conteudo />
    </Suspense>
  );
}

async function Conteudo() {
  const d = await buscarFinanceiroDaEscola().catch(() => null);
  if (!d) return <ErroAoCarregar mensagem="Não foi possível carregar o financeiro." />;
  const recorrentes = d.contratos.filter((c) => c.status === "ativo" && c.formaPagamento === "cartao_recorrente").length;
  return <VisaoGeral parcelas={d.parcelas} mesAtual={d.hoje.slice(0, 7)} recorrentes={recorrentes} />;
}
