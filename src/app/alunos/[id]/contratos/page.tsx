import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getModalidades, getMotivosEncerramento } from "@/lib/api";
import { diasAte, vencimentos } from "@/lib/contratos";
import { FORMAS } from "@/lib/financeiro";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import { buscarDadosDoAluno } from "../dadosAluno";
import { SituacaoContrato } from "./SituacaoContrato";
import { TrocarPlano } from "./TrocarPlano";

export const metadata: Metadata = { title: "Contratos do aluno" };

export default function ContratosPage({ params }: PageProps<"/alunos/[id]/contratos">) {
  return (
    <Suspense fallback={<Esqueleto />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

const STATUS = { ativo: "Ativo", trancado: "Trancado", encerrado: "Encerrado" };

async function Conteudo({ params }: { params: PageProps<"/alunos/[id]/contratos">["params"] }) {
  const { id } = await params;
  const d = await buscarDadosDoAluno(id);
  if (!d) return <ErroAoCarregar mensagem="Não foi possível carregar os contratos." />;
  const nomePlano = (planoId: string) => d.planos.find((p) => p.id === planoId)?.nome ?? "Plano desativado";

  if (d.contratos.length === 0) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-muted">Sem contrato.</p>
        {d.podeEditar && (
          <Link href={`/alunos/${id}/matricular`} className={BOTAO.primario}>
            Matricular
          </Link>
        )}
      </div>
    );
  }

  const atual = d.contratos.find((c) => c.status !== "encerrado");
  const motivos = await getMotivosEncerramento().catch(() => []);
  const vigente = d.contratos.find((c) => c.status === "ativo");
  const proxima = d.parcelas
    .filter((x) => x.contratoId === vigente?.id && x.situacao === "a_vencer")
    .map((x) => x.vencimento)
    .sort()[0];
  const ativas = await getModalidades().catch(() => []);

  const encerrados = d.contratos.filter((c) => c.status === "encerrado");
  const cartao = (c: (typeof d.contratos)[number]) => (
        <li key={c.id} className="rounded-xl border border-line bg-surface p-4">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-display text-lg font-bold">Contrato {c.numero}</span>
            <span className={`rounded-full px-2 text-xs font-semibold ${c.status === "ativo" ? "bg-ok-soft text-ok" : "bg-surface-2 text-muted"}`}>
              {STATUS[c.status]}
            </span>
          </p>
          <p>
            {nomePlano(c.planoId)} · {formatarMoeda(c.valorMensal)}/mês
          </p>
          <p className="text-sm text-muted">
            {c.modalidadeIds.map((m) => d.modalidades.find((x) => x.id === m)?.nome).join(", ")} · vence dia {c.diaVencimento} ·{" "}
            {FORMAS[c.formaPagamento]} · desde {formatarData(c.inicio)}
            {c.fim && ` até ${formatarData(c.fim)}`}
          </p>
          <h3 className="mt-3 text-sm font-semibold">Histórico</h3>
          <ol className="mt-1 border-l border-line pl-3 text-sm">
            {[...c.versoes].reverse().map((v) => (
              <li key={v.versao} className="py-1">
                <span className="font-semibold">Versão {v.versao}</span> · {formatarData(v.data)} · {v.descricao}
                <span className="block text-muted">
                  {nomePlano(v.planoId)} · {formatarMoeda(v.valorMensal)}
                </span>
              </li>
            ))}
          </ol>
        </li>
      );

  return (
    <div className="flex flex-col gap-4">
      {vigente && d.podeTrocarPlano && (
        <TrocarPlano
          alunoId={id}
          valorAtual={vigente.valorMensal}
          planoAtualId={vigente.planoId}
          modalidadeIds={vigente.modalidadeIds}
          dias={diasAte(d.hoje, proxima ?? vencimentos(d.hoje, vigente.diaVencimento, 1)[0])}
          planos={d.planos.filter((p) => p.ativo)}
          modalidades={ativas.map((m) => ({ id: m.id, nome: m.nome }))}
          turmas={d.turmas}
          turmasAtuais={d.aluno.turmaIds}
        />
      )}
      {atual && d.podeEditar && <SituacaoContrato alunoId={id} trancado={atual.status === "trancado"} motivos={motivos} hoje={d.hoje} />}
    <ul className="flex flex-col gap-4">
      {d.contratos.filter((c) => c.status !== "encerrado").map(cartao)}
    </ul>
      {encerrados.length > 0 && (
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">
            Contratos encerrados ({encerrados.length})
          </summary>
          <ul className="flex flex-col gap-4">{[...encerrados].reverse().map(cartao)}</ul>
        </details>
      )}
    </div>
  );
}
