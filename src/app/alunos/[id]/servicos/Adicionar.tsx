"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao } from "@/components/ui/Campo";
import { adicionarServico } from "../perfilActions";

export function Adicionar({ alunoId, opcoes }: { alunoId: string; opcoes: { valor: string; rotulo: string }[] }) {
  const [escolha, setEscolha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        iniciar(async () => {
          const r = await adicionarServico(alunoId, escolha);
          setErro(r.ok ? null : r.mensagem);
          if (r.ok) setEscolha("");
        });
      }}
    >
      <CampoSelecao id="servico" rotulo="Novo serviço" vazio="Escolha" opcoes={opcoes} value={escolha} onChange={(e) => setEscolha(e.target.value)} />
      <button type="submit" disabled={!escolha || salvando} className={BOTAO.primario}>
        Adicionar
      </button>
      {erro && <p role="alert" className="w-full text-sm text-accent">{erro}</p>}
    </form>
  );
}
