"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoTexto } from "@/components/ui/Campo";
import type { Ajustes } from "@/types";
import { salvar } from "../ajustes";

const CAMPOS = [
  ["banco", "Banco"],
  ["agencia", "Agência"],
  ["conta", "Conta"],
  ["titular", "Titular"],
] as const;

export function Conta({ inicial }: { inicial: Ajustes["conta"] }) {
  const [conta, setConta] = useState(inicial);
  const [aviso, setAviso] = useState("");
  const [salvando, iniciar] = useTransition();

  return (
    <form
      className="mt-4 flex max-w-xl flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        iniciar(async () => {
          const r = await salvar({ conta });
          setAviso(r.ok ? "Dados bancários salvos." : r.mensagem);
        });
      }}
    >
      {CAMPOS.map(([campo, rotulo]) => (
        <CampoTexto
          key={campo}
          id={campo}
          rotulo={rotulo}
          value={conta[campo]}
          onChange={(e) => {
            setConta({ ...conta, [campo]: e.target.value });
            setAviso("");
          }}
        />
      ))}
      <button type="submit" disabled={salvando} className={`${BOTAO.primario} self-start`}>
        {salvando ? "Salvando…" : "Salvar"}
      </button>
      <p role="status" className="text-sm text-muted">{aviso}</p>
    </form>
  );
}
