"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoTexto } from "@/components/ui/Campo";
import { FORMAS } from "@/lib/financeiro";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import type { Caixa, FechamentoCaixa, Pagamento } from "@/types";
import { desfazer, fechar, reabrir } from "../actions";

interface Props {
  caixa: Caixa;
  pagamentos: Pagamento[];
  fechamentos: FechamentoCaixa[];
  podeFechar: boolean;
  podeReabrir: boolean;
}

export function TelaCaixa({ caixa, pagamentos, fechamentos, podeFechar, podeReabrir }: Props) {
  const [contado, setContado] = useState("");
  const [justificativa, setJustificativa] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();
  const fechado = caixa.status === "fechado";
  const total = caixa.lancamentos.reduce((s, l) => s + l.valor, 0);
  const esperado = caixa.lancamentos.find((l) => l.formaPagamento === "dinheiro")?.valor ?? 0;
  const diferenca = contado === "" ? null : Math.round((Number(contado) - esperado) * 100) / 100;

  function agir(acao: () => ReturnType<typeof reabrir>) {
    setErro(null);
    iniciar(async () => {
      const r = await acao();
      if (!r.ok) setErro(r.mensagem);
      else {
        setContado("");
        setJustificativa("");
      }
    });
  }

  return (
    <div className="mt-4 flex flex-col gap-4">
      <section className="rounded-xl border border-line bg-surface">
        <h2 className="border-b border-line px-4 py-3 font-display text-lg font-bold">
          Caixa de {formatarData(caixa.data)} · {fechado ? "Fechado" : "Aberto"}
        </h2>
        <ul className="divide-y divide-line">
          {caixa.lancamentos.map((l) => (
            <li key={l.formaPagamento} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1">
                <p className="font-semibold">{FORMAS[l.formaPagamento]}</p>
                <p className="text-sm text-muted">
                  {l.quantidade} lançamentos · {l.baixaAutomatica ? "conferido pelo sistema" : "lançado na recepção"}
                </p>
              </div>
              <span className="font-semibold tabular-nums">{formatarMoeda(l.valor)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-line px-4 py-3 text-lg font-bold">
          Total do dia <span className="tabular-nums">{formatarMoeda(total)}</span>
        </p>
      </section>

      {pagamentos.length > 0 && (
        <section className="rounded-xl border border-line bg-surface">
          <h2 className="border-b border-line px-4 py-3 font-semibold">Lançamentos de hoje no Octa</h2>
          <ul className="divide-y divide-line">
            {pagamentos.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-2 text-sm">
                <span className="flex-1">
                  {p.descricao} · {FORMAS[p.formaPagamento]}
                </span>
                <span className="tabular-nums">{formatarMoeda(p.valor)}</span>
                {!fechado && (
                  <button type="button" disabled={salvando} onClick={() => agir(() => desfazer(p.id))} className="min-h-11 px-2 font-semibold text-accent hover:underline">
                    Desfazer
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {!fechado && podeFechar && (
        <form
          className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 md:max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            if (contado === "") return setErro("Digite o dinheiro contado.");
            if (diferenca !== 0 && !justificativa.trim()) return setErro("Explique a diferença.");
            agir(() => fechar(Number(contado), justificativa));
          }}
        >
          <CampoTexto id="contado" rotulo="Dinheiro contado na gaveta" type="number" min="0" step="0.01" value={contado} onChange={(e) => setContado(e.target.value)} />
          {diferenca !== null && (
            <p className={`font-semibold ${diferenca === 0 ? "text-ok" : "text-accent"}`} aria-live="polite">
              Diferença: {formatarMoeda(diferenca)} {diferenca === 0 ? "(confere)" : diferenca > 0 ? "(sobrando)" : "(faltando)"}
            </p>
          )}
          {diferenca !== null && diferenca !== 0 && (
            <CampoTexto id="justificativa" rotulo="Justificativa" value={justificativa} onChange={(e) => setJustificativa(e.target.value)} />
          )}
          <button type="submit" disabled={salvando} className={BOTAO.primario}>
            Fechar caixa
          </button>
        </form>
      )}

      {fechado && podeReabrir && (
        <button type="button" disabled={salvando} onClick={() => agir(reabrir)} className={`${BOTAO.secundario} self-start`}>
          Reabrir caixa
        </button>
      )}
      {erro && (
        <p role="alert" className="text-sm text-accent">
          {erro}
        </p>
      )}

      <section className="rounded-xl border border-line bg-surface">
        <h2 className="border-b border-line px-4 py-3 font-semibold">Caixas fechados</h2>
        <ul className="divide-y divide-line">
          {fechamentos.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-x-4 px-4 py-3 text-sm">
              <span className="font-semibold">{formatarData(f.data)}</span>
              <span className="flex-1 text-muted">
                Fechado por {f.fechadoPor}
                {f.reabertoPor && ` · reaberto por ${f.reabertoPor}`}
                {f.justificativa && ` · ${f.justificativa}`}
              </span>
              <span className={`tabular-nums ${f.diferenca === 0 ? "text-ok" : "text-accent"}`}>Diferença {formatarMoeda(f.diferenca)}</span>
              <span className="font-semibold tabular-nums">{formatarMoeda(f.total)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
