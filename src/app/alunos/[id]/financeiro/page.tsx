import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buscarFormasAceitas, buscarParcelasEmAberto } from "@/app/financeiro/pagamentos";
import { LancarPagamento } from "@/components/LancarPagamento";
import { BOTAO } from "@/components/ui/Botao";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { EtiquetaSituacao } from "@/components/ui/Situacao";
import { FORMAS, somar } from "@/lib/financeiro";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import { buscarDadosDoAluno } from "../dadosAluno";
import { Credito } from "./Credito";

export const metadata: Metadata = { title: "Financeiro do aluno" };

export default function FinanceiroAlunoPage({ params }: PageProps<"/alunos/[id]/financeiro">) {
  return (
    <Suspense fallback={<Esqueleto formato="tabela" />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: PageProps<"/alunos/[id]/financeiro">["params"] }) {
  const { id } = await params;
  const [d, abertas, formas] = await Promise.all([buscarDadosDoAluno(id), buscarParcelasEmAberto(id), buscarFormasAceitas()]);
  if (!d) return <ErroAoCarregar mensagem="Não foi possível carregar o financeiro do aluno." />;
  const parcelas = [...d.parcelas].sort((a, b) => b.vencimento.localeCompare(a.vencimento));
  const de = (s: string) => somar(d.parcelas.filter((p) => p.situacao === s));
  const totais = [
    ["Pago", de("paga")],
    ["A vencer", de("a_vencer")],
    ["Em atraso", de("atrasada")],
    ["Créditos", d.aluno.creditos],
  ] as const;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {totais.map(([rotulo, valor]) => (
          <div key={rotulo} className="rounded-xl border border-line bg-surface p-4">
            <p className="text-sm text-muted">{rotulo}</p>
            <p className="font-display text-xl font-bold tabular-nums">{formatarMoeda(valor)}</p>
          </div>
        ))}
      </div>
      {d.podePagar && (
        <div className="flex flex-wrap gap-2">
          <LancarPagamento parcelas={abertas} formas={formas} />
          <Credito alunoId={id} />
        </div>
      )}
      {parcelas.length === 0 ? (
        <p className="text-muted">Nenhuma parcela.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th className="p-3">Descrição</th>
                <th className="p-3">Vencimento</th>
                <th className="p-3">Forma</th>
                <th className="p-3">Situação</th>
                <th className="p-3 text-right">Valor</th>
                <th className="p-3">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {parcelas.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="p-3">{p.descricao}</td>
                  <td className="p-3">{formatarData(p.vencimento)}</td>
                  <td className="p-3">{FORMAS[p.formaPagamento]}</td>
                  <td className="p-3">
                    <EtiquetaSituacao situacao={p.situacao} />
                  </td>
                  <td className="p-3 text-right tabular-nums">{formatarMoeda(p.valor)}</td>
                  <td className="p-3 text-right">
                    {d.podePagar && (p.situacao === "atrasada" || p.situacao === "a_vencer") && (
                      <Link href={`/financeiro/pix/${p.id}`} className={BOTAO.secundario}>
                        Gerar PIX
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
