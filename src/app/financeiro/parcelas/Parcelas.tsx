"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { BotaoExportar } from "@/components/ui/BotaoExportar";
import { BotaoCobrar } from "@/components/BotaoCobrar";
import { BOTAO } from "@/components/ui/Botao";
import { Janela } from "@/components/ui/Janela";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { EtiquetaSituacao } from "@/components/ui/Situacao";
import { Vazio } from "@/components/ui/Vazio";
import { FORMAS, SITUACOES, totaisPorSituacao } from "@/lib/financeiro";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import type { Parcela } from "@/types";

export type LinhaParcela = Parcela & { alunoNome: string; mensagem: string; whatsapp: string | null };

export function Parcelas({ parcelas, situacaoInicial }: { parcelas: LinhaParcela[]; situacaoInicial: string }) {
  const [situacao, setSituacao] = useState(situacaoInicial);
  const [forma, setForma] = useState("");
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [busca, setBusca] = useState("");
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [lote, setLote] = useState(false);

  const semSituacao = parcelas.filter(
    (p) =>
      (!forma || p.formaPagamento === forma) &&
      (!de || p.vencimento >= de) &&
      (!ate || p.vencimento <= ate) &&
      p.alunoNome.toLowerCase().includes(busca.trim().toLowerCase()),
  );
  const lista = semSituacao
    .filter((p) => !situacao || p.situacao === situacao)
    // Atrasadas na frente, depois por vencimento.
    .sort((a, b) => Number(b.situacao === "atrasada") - Number(a.situacao === "atrasada") || a.vencimento.localeCompare(b.vencimento));

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {totaisPorSituacao(semSituacao).map((t) => (
          <button
            key={t.situacao}
            type="button"
            aria-pressed={situacao === t.situacao}
            onClick={() => setSituacao(situacao === t.situacao ? "" : t.situacao)}
            className={`rounded-xl border bg-surface p-3 text-left ${situacao === t.situacao ? "border-ink" : "border-line"}`}
          >
            <span className="block text-sm text-muted">{SITUACOES[t.situacao].rotulo}</span>
            <span className={`block text-lg font-bold tabular-nums ${t.situacao === "atrasada" && t.valor > 0 ? "text-accent" : ""}`}>
              {formatarMoeda(t.valor)}
            </span>
            <span className="text-xs text-muted">{t.quantidade} parcelas</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <CampoSelecao id="situacao" rotulo="Situação" vazio="Todas" value={situacao} onChange={(e) => setSituacao(e.target.value)} opcoes={Object.entries(SITUACOES).map(([valor, s]) => ({ valor, rotulo: s.rotulo }))} />
        <CampoSelecao id="forma" rotulo="Forma" vazio="Todas" value={forma} onChange={(e) => setForma(e.target.value)} opcoes={Object.entries(FORMAS).map(([valor, rotulo]) => ({ valor, rotulo }))} />
        <CampoTexto id="de" rotulo="Vence de" type="date" value={de} onChange={(e) => setDe(e.target.value)} />
        <CampoTexto id="ate" rotulo="Até" type="date" value={ate} onChange={(e) => setAte(e.target.value)} />
        <CampoTexto id="busca" rotulo="Aluno" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>

      {lista.some((p) => p.situacao === "atrasada") && (
        <button type="button" disabled={marcadas.length === 0} onClick={() => setLote(true)} className={`${BOTAO.secundario} self-start`}>
          Cobrar marcadas ({marcadas.length})
        </button>
      )}

      <BotaoExportar
        nome="parcelas"
        colunas={["Aluno", "Descrição", "Vencimento", "Forma", "Situação", "Valor"]}
        linhas={lista.map((p) => [p.alunoNome, p.descricao, formatarData(p.vencimento), FORMAS[p.formaPagamento], SITUACOES[p.situacao].rotulo, p.valor])}
      />

      {lista.length === 0 ? (
        <Vazio titulo="Nenhuma parcela com esses filtros" />
      ) : (
        <TabelaParcelas
          lista={lista}
          antes={(p) =>
            p.situacao === "atrasada" && (
              <input
                type="checkbox"
                className="size-5 accent-[var(--accent)]"
                aria-label={`Marcar ${p.alunoNome}, ${p.descricao}`}
                checked={marcadas.includes(p.id)}
                onChange={(e) => setMarcadas(e.target.checked ? [...marcadas, p.id] : marcadas.filter((id) => id !== p.id))}
              />
            )
          }
          acoes={(p) =>
            (p.situacao === "atrasada" || p.situacao === "a_vencer") && (
              <span className="flex gap-2">
                <Link href={`/financeiro/pix/${p.id}`} className={BOTAO.secundario}>
                  PIX
                </Link>
                {p.situacao === "atrasada" && <BotaoCobrar alunoId={p.alunoId} href={p.whatsapp} texto={p.mensagem} />}
              </span>
            )
          }
        />
      )}

      <Janela aberta={lote} onFechar={() => setLote(false)} titulo="Cobrança em lote">
        <p className="text-sm text-muted">Envie uma a uma. Cada envio fica registrado no aluno.</p>
        <ul className="flex flex-col gap-3">
          {parcelas
            .filter((p) => marcadas.includes(p.id))
            .map((p) => (
              <li key={p.id} className="rounded-lg border border-line p-3">
                <p className="font-semibold">{p.alunoNome}</p>
                <p className="my-2 text-sm text-muted">{p.mensagem}</p>
                <BotaoCobrar alunoId={p.alunoId} href={p.whatsapp} texto={p.mensagem} rotulo="Enviar" />
              </li>
            ))}
        </ul>
      </Janela>
    </div>
  );
}

function TabelaParcelas({
  lista,
  antes,
  acoes,
}: {
  lista: LinhaParcela[];
  antes?: (p: LinhaParcela) => ReactNode;
  acoes?: (p: LinhaParcela) => ReactNode;
}) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
      {lista.map((p) => (
        <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          {antes?.(p)}
          <div className="min-w-48 flex-1">
            <Link href={`/alunos/${p.alunoId}/financeiro`} className="font-semibold hover:underline">
              {p.alunoNome}
            </Link>
            <p className="text-sm text-muted">
              {p.descricao} · vence {formatarData(p.vencimento)} · {FORMAS[p.formaPagamento]}
            </p>
          </div>
          <EtiquetaSituacao situacao={p.situacao} />
          <span className="w-28 text-right font-semibold tabular-nums">{formatarMoeda(p.valor)}</span>
          {acoes?.(p)}
        </li>
      ))}
    </ul>
  );
}
