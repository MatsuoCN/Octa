"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import type { Contato } from "@/types";
import { registrar } from "./actions";

export function Registrar({ alunoId }: { alunoId: string }) {
  const [tipo, setTipo] = useState<Contato["tipo"]>("mensagem");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  return (
    <form
      className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!texto.trim()) return setErro("Escreva o que foi conversado.");
        setErro(null);
        iniciar(async () => {
          const r = await registrar(alunoId, tipo, texto.trim());
          if (r.ok) setTexto("");
          else setErro(r.mensagem);
        });
      }}
    >
      <CampoSelecao
        id="tipo"
        rotulo="Tipo"
        vazio="Escolha"
        value={tipo}
        onChange={(e) => setTipo((e.target.value || "mensagem") as Contato["tipo"])}
        opcoes={[
          { valor: "mensagem", rotulo: "Mensagem" },
          { valor: "ligacao", rotulo: "Ligação" },
          { valor: "lembrete", rotulo: "Lembrete" },
          { valor: "cobranca", rotulo: "Cobrança" },
        ]}
      />
      <CampoTexto id="texto" rotulo="Anotação" value={texto} onChange={(e) => setTexto(e.target.value)} />
      {erro && <p role="alert" className="text-sm text-accent">{erro}</p>}
      <button type="submit" disabled={salvando} className={`${BOTAO.primario} self-start`}>
        Registrar contato
      </button>
    </form>
  );
}
