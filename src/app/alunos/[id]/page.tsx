import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BotaoCobrar } from "@/components/BotaoCobrar";
import { BOTAO } from "@/components/ui/Botao";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { FORMAS, somar } from "@/lib/financeiro";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import { whatsappComTexto } from "@/lib/mensagens";
import { DIAS_SEMANA } from "@/lib/turmas";
import { buscarDadosDoAluno } from "./dadosAluno";
import { Notas } from "./Notas";

export const metadata: Metadata = { title: "Aluno" };

/** Aba Resumo (ALUNOS-07). */
export default function ResumoAlunoPage({ params }: PageProps<"/alunos/[id]">) {
  return (
    <Suspense fallback={<Esqueleto formato="cards" />}>
      <Resumo params={params} />
    </Suspense>
  );
}

async function Resumo({ params }: { params: PageProps<"/alunos/[id]">["params"] }) {
  const { id } = await params;
  const d = await buscarDadosDoAluno(id);
  if (!d) return <ErroAoCarregar mensagem="Não foi possível carregar o resumo." />;
  const { aluno } = d;

  const contrato = d.contratos.find((c) => c.status !== "encerrado");
  const atrasadas = d.parcelas.filter((p) => p.situacao === "atrasada").sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  const proxima = d.parcelas.filter((p) => p.situacao === "a_vencer").sort((a, b) => a.vencimento.localeCompare(b.vencimento))[0];
  const devendo = somar(atrasadas);
  const matricula = !contrato
    ? "Sem contrato"
    : aluno.status === "trancado"
      ? "Trancado"
      : devendo > 0
        ? "Em atraso"
        : "Em dia";
  const texto = `Olá, ${aluno.nome.split(" ")[0]}! Consta em aberto ${formatarMoeda(devendo)}. Qualquer dúvida, é só responder por aqui.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Cartao titulo="Matrícula" alerta={devendo > 0} valor={matricula}>
          {atrasadas[0] && `Atraso desde ${formatarData(atrasadas[0].vencimento)}`}
          {aluno.trancamento && aluno.status === "trancado" && `De ${formatarData(aluno.trancamento.inicio)} a ${formatarData(aluno.trancamento.fim)}`}
          {aluno.encerramento && !contrato && `Encerrado em ${formatarData(aluno.encerramento.data)}: ${aluno.encerramento.motivo}`}
        </Cartao>
        <Cartao titulo="Em atraso" alerta={devendo > 0} valor={formatarMoeda(devendo)}>
          {devendo > 0 && d.podeCobrar && (
            <BotaoCobrar alunoId={aluno.id} href={whatsappComTexto(aluno.telefone, texto)} texto={texto} rotulo="Cobrar no WhatsApp" />
          )}
        </Cartao>
        <Cartao titulo="Créditos com a escola" valor={formatarMoeda(aluno.creditos)} />
        <Cartao titulo="Próximo vencimento" valor={proxima ? formatarData(proxima.vencimento) : "—"}>
          {proxima && `${formatarMoeda(proxima.valor)} · ${FORMAS[proxima.formaPagamento]}`}
        </Cartao>
      </div>

      <section className="rounded-xl border border-line bg-surface p-4">
        <h2 className="font-semibold">Contrato ativo</h2>
        {contrato ? (
          <>
            <p className="mt-1">
              {d.planos.find((p) => p.id === contrato.planoId)?.nome ?? "Plano desativado"} ·{" "}
              {contrato.modalidadeIds.map((m) => d.modalidades.find((x) => x.id === m)?.nome).join(", ")}
            </p>
            <ul className="mt-2 text-sm text-muted">
              {d.turmas
                .filter((t) => aluno.turmaIds.includes(t.id))
                .map((t) => (
                  <li key={t.id}>
                    <Link href={`/turmas/${t.id}`} className="hover:underline">
                      {d.modalidades.find((m) => m.id === t.modalidadeId)?.nome} · {DIAS_SEMANA[t.diaSemana].nome} {t.horario}
                    </Link>
                  </li>
                ))}
            </ul>
          </>
        ) : (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <p className="text-muted">Sem contrato</p>
            {d.podeEditar && (
              <Link href={`/alunos/${aluno.id}/matricular`} className={BOTAO.primario}>
                Matricular
              </Link>
            )}
          </div>
        )}
      </section>

      <Notas alunoId={aluno.id} observacoes={aluno.observacoes} documentos={aluno.documentos ?? []} podeEditar={d.podeEditar} />
    </div>
  );
}

function Cartao({ titulo, valor, alerta, children }: { titulo: string; valor: string; alerta?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`rounded-xl border bg-surface p-4 ${alerta ? "border-accent" : "border-line"}`}>
      <p className="text-sm text-muted">{titulo}</p>
      <p className={`font-display text-xl font-bold ${alerta ? "text-accent" : ""}`}>{valor}</p>
      <div className="mt-1 text-sm text-muted">{children}</div>
    </div>
  );
}
