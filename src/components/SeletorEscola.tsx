"use client";

import { useTransition } from "react";
import { trocarEscola } from "@/app/escolaActions";

export function SeletorEscola({ atual, escolas }: { atual: string; escolas: { id: string; nome: string }[] }) {
  const [trocando, iniciar] = useTransition();
  return (
    <select
      aria-label="Escola"
      value={atual}
      disabled={trocando}
      onChange={(e) => {
        const id = e.target.value;
        iniciar(() => trocarEscola(id));
      }}
      className="min-h-11 w-full rounded-lg border border-side-line bg-side-hover px-2 text-sm font-semibold text-side-ink"
    >
      {escolas.map((e) => (
        <option key={e.id} value={e.id} className="text-black">
          {e.nome}
        </option>
      ))}
    </select>
  );
}
