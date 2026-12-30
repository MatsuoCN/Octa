"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoTexto } from "@/components/ui/Campo";
import type { Ajustes } from "@/types";
import { salvar } from "../ajustes";

const OPCOES = [
  ["vencimento", "Lembrete de vencimento"],
  ["atraso", "Aviso de parcela vencida"],
  ["aula", "Lembrete de aula"],
] as const;

export function Chaves({ inicial }: { inicial: Ajustes["notificacoes"] }) {
  const [dados, setDados] = useState(inicial);
  const [aviso, setAviso] = useState("");
  const [salvando, iniciar] = useTransition();
  const mudar = (parte: Partial<Ajustes["notificacoes"]>) => {
    setDados({ ...dados, ...parte });
    setAviso("");
  };

  return (
    <form
      className="mt-4 flex max-w-xl flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        iniciar(async () => {
          const r = await salvar({ notificacoes: dados });
          setAviso(r.ok ? "Notificações salvas." : r.mensagem);
        });
      }}
    >
      <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
        {OPCOES.map(([chave, rotulo]) => (
          <li key={chave}>
            <label className="flex min-h-14 items-center gap-3 px-4 py-3">
              <span className="flex-1 font-semibold">{rotulo}</span>
              <input
                type="checkbox"
                role="switch"
                className="size-6 accent-[var(--accent)]"
                checked={dados[chave]}
                onChange={(e) => mudar({ [chave]: e.target.checked })}
              />
            </label>
          </li>
        ))}
      </ul>
      <CampoTexto
        id="dias-antes"
        rotulo="Lembrar quantos dias antes do vencimento"
        type="number"
        min="1"
        max="30"
        disabled={!dados.vencimento}
        value={String(dados.diasAntes || "")}
        onChange={(e) => mudar({ diasAntes: Number(e.target.value) })}
      />
      <button type="submit" disabled={salvando} className={`${BOTAO.primario} self-start`}>
        {salvando ? "Salvando…" : "Salvar"}
      </button>
      <p role="status" className="text-sm text-muted">{aviso}</p>
    </form>
  );
}
