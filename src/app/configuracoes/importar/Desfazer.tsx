"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { desfazer } from "./actions";

export function Desfazer({ loteId, onFeito }: { loteId: string; onFeito?: () => void }) {
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={salvando}
        className={BOTAO.secundario}
        onClick={() => {
          if (!window.confirm("Desfazer remove tudo o que este lote criou. Continuar?")) return;
          iniciar(async () => {
            const r = await desfazer(loteId);
            if (r.ok) onFeito?.();
            else setErro(r.mensagem);
          });
        }}
      >
        {salvando ? "Desfazendo…" : "Desfazer importação"}
      </button>
      {erro && <span role="alert" className="text-sm text-accent">{erro}</span>}
    </span>
  );
}
