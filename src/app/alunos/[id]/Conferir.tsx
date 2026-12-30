"use client";

import { useTransition } from "react";
import { conferir } from "./perfilActions";

export function Conferir({ alunoId }: { alunoId: string }) {
  const [salvando, iniciar] = useTransition();
  return (
    <button
      type="button"
      disabled={salvando}
      onClick={() => iniciar(async () => void (await conferir(alunoId)))}
      className="min-h-11 rounded-full bg-gold-soft px-3 text-xs font-semibold text-gold"
      title="Cadastro veio pelo convite. Toque depois de conferir os dados."
    >
      Conferir · marcar como conferido
    </button>
  );
}
