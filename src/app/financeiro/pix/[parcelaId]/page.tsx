import type { Metadata } from "next";
import { Suspense } from "react";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getAlunos, getFormasAceitas, getParcelas } from "@/lib/api";
import { Pix } from "./Pix";

export const metadata: Metadata = { title: "Pagamento PIX" };

export default function PixPage({ params }: PageProps<"/financeiro/pix/[parcelaId]">) {
  return (
    <div className="mx-auto mt-4 max-w-md">
      <Suspense fallback={<Esqueleto />}>
        <Conteudo params={params} />
      </Suspense>
    </div>
  );
}

async function Conteudo({ params }: { params: PageProps<"/financeiro/pix/[parcelaId]">["params"] }) {
  const { parcelaId } = await params;
  const dados = await Promise.all([getParcelas(), getAlunos(), getFormasAceitas()]).catch(() => null);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível gerar o PIX." />;
  if (!dados[2].pix) return <p className="text-sm text-muted">A escola não está aceitando PIX (Administrativo › Métodos de pagamento).</p>;
  const parcela = dados[0].find((p) => p.id === parcelaId);
  const aluno = dados[1].find((a) => a.id === parcela?.alunoId);
  if (!parcela || !aluno) return <p className="text-sm text-muted">Parcela não encontrada.</p>;
  return (
    <>
      <p className="mb-3 text-center">
        <span className="font-semibold">{aluno.nome}</span> · {parcela.descricao}
      </p>
      <Pix parcelaId={parcela.id} valor={parcela.valor} pago={parcela.situacao === "paga"} />
    </>
  );
}
