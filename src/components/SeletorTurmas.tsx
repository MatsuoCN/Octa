"use client";

import { DIAS_SEMANA, estaLotada } from "@/lib/turmas";
import type { Turma } from "@/types";

interface Props {
  modalidades: { id: string; nome: string }[];
  turmas: Turma[];
  escolhidas: string[];
  onMudar: (ids: string[]) => void;
}

/** Turmas das modalidades escolhidas, com as vagas. Lotada fica desativada. */
export function SeletorTurmas({ modalidades, turmas, escolhidas, onMudar }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {modalidades.map((m) => (
        <fieldset key={m.id}>
          <legend className="font-semibold">{m.nome}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {turmas
              .filter((t) => t.modalidadeId === m.id)
              .map((t) => {
                const marcada = escolhidas.includes(t.id);
                const lotada = estaLotada(t) && !marcada;
                return (
                  <label
                    key={t.id}
                    className={`flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 text-sm ${lotada ? "opacity-50" : ""}`}
                  >
                    <input
                      type="checkbox"
                      className="size-5 accent-[var(--accent)]"
                      disabled={lotada}
                      checked={marcada}
                      onChange={(e) => onMudar(e.target.checked ? [...escolhidas, t.id] : escolhidas.filter((id) => id !== t.id))}
                    />
                    <span className="flex-1">
                      {DIAS_SEMANA[t.diaSemana].nome} {t.horario}
                    </span>
                    <span className="text-muted">{lotada ? "Lotada" : `${t.capacidade - t.ocupacao} vagas`}</span>
                  </label>
                );
              })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
