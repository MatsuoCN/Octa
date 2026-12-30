"use client";

import { useState } from "react";
import { CampoSelecao } from "@/components/ui/Campo";
import { FORMAS, resumoDoMes } from "@/lib/financeiro";
import { formatarMesAno, formatarMoeda } from "@/lib/formatadores";
import type { Parcela } from "@/types";

export function VisaoGeral({ parcelas, mesAtual, recorrentes }: { parcelas: Parcela[]; mesAtual: string; recorrentes: number }) {
  const meses = [...new Set([mesAtual, ...parcelas.map((p) => p.vencimento.slice(0, 7))])].sort().reverse();
  const [mes, setMes] = useState(mesAtual);
  const r = resumoDoMes(parcelas, mes);
  const maior = Math.max(1, ...r.porForma.map((f) => f.valor));

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="max-w-48">
        <CampoSelecao id="mes" rotulo="Mês" vazio="Escolha" value={mes} onChange={(e) => setMes(e.target.value || mesAtual)} opcoes={meses.map((m) => ({ valor: m, rotulo: formatarMesAno(`${m}-01`) }))} />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Cartao titulo="Recebido no mês" valor={formatarMoeda(r.recebido)} detalhe={`${r.percentualRecebido}% do previsto (${formatarMoeda(r.previsto)})`} />
        <Cartao titulo="A receber até o fim do mês" valor={formatarMoeda(r.aReceber)} />
        <Cartao titulo="Em atraso" valor={formatarMoeda(r.atrasado)} detalhe={`${r.percentualAtraso}% da carteira`} alerta={r.atrasado > 0} />
        <Cartao titulo="Recorrência ativa" valor={String(recorrentes)} detalhe="contratos no cartão" />
      </div>
      <section className="rounded-xl border border-line bg-surface p-4">
        <h2 className="font-semibold">Recebido por forma de pagamento</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {r.porForma.map((f) => (
            <li key={f.forma}>
              <div className="flex justify-between text-sm">
                <span>{FORMAS[f.forma]}</span>
                <span className="font-semibold tabular-nums">{formatarMoeda(f.valor)}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-line" aria-hidden>
                <div className="h-full rounded-full bg-accent" style={{ width: `${(f.valor / maior) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Cartao({ titulo, valor, detalhe, alerta }: { titulo: string; valor: string; detalhe?: string; alerta?: boolean }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="text-sm text-muted">{titulo}</p>
      <p className={`mt-1 font-display text-2xl font-bold tabular-nums ${alerta ? "text-accent" : ""}`}>{valor}</p>
      {detalhe && <p className="text-xs text-muted">{detalhe}</p>}
    </div>
  );
}
