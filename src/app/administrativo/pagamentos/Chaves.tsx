"use client";

import { useState, useTransition } from "react";
import { FORMAS } from "@/lib/financeiro";
import type { FormaPagamento } from "@/types";
import { alternarForma } from "./actions";

const TAXAS: Record<FormaPagamento, string> = {
  pix: "Taxa de exemplo: 0,99% por transação",
  cartao_recorrente: "Taxa de exemplo: 3,49% por cobrança",
  dinheiro: "Sem taxa",
  maquininha: "Taxa da sua maquininha (exemplo: 2,5%)",
};

export function Chaves({ formas, podeMudar }: { formas: Record<FormaPagamento, boolean>; podeMudar: boolean }) {
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();
  return (
    <>
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
        {(Object.keys(formas) as FormaPagamento[]).map((f) => (
          <li key={f}>
            <label className="flex min-h-14 items-center gap-3 px-4 py-3">
              <span className="flex-1">
                <span className="block font-semibold">{FORMAS[f]}</span>
                <span className="text-sm text-muted">{TAXAS[f]}</span>
              </span>
              <input
                type="checkbox"
                role="switch"
                className="size-6 accent-[var(--accent)]"
                checked={formas[f]}
                disabled={!podeMudar || salvando}
                onChange={(e) => {
                  const aceita = e.target.checked;
                  iniciar(async () => {
                    const r = await alternarForma(f, aceita);
                    setErro(r.ok ? null : r.mensagem);
                  });
                }}
              />
            </label>
          </li>
        ))}
      </ul>
      {erro && <p role="alert" className="mt-2 text-sm text-accent">{erro}</p>}
    </>
  );
}
