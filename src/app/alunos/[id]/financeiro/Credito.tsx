"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoTexto } from "@/components/ui/Campo";
import { Janela } from "@/components/ui/Janela";
import { darCredito } from "../perfilActions";

export function Credito({ alunoId }: { alunoId: string }) {
  const [aberta, setAberta] = useState(false);
  const [valor, setValor] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  return (
    <>
      <button
        type="button"
        className={BOTAO.secundario}
        onClick={() => {
          setValor("");
          setErro(null);
          setAberta(true);
        }}
      >
        Conceder crédito
      </button>
      <Janela aberta={aberta} onFechar={() => setAberta(false)} titulo="Conceder crédito">
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            iniciar(async () => {
              const r = await darCredito(alunoId, Number(valor));
              if (r.ok) setAberta(false);
              else setErro(r.mensagem);
            });
          }}
        >
          <CampoTexto id="credito" rotulo="Valor (R$)" type="number" min="0.01" step="0.01" required value={valor} onChange={(e) => setValor(e.target.value)} />
          {erro && <p role="alert" className="text-sm text-accent">{erro}</p>}
          <button type="submit" disabled={salvando} className={BOTAO.primario}>
            Conceder
          </button>
        </form>
      </Janela>
    </>
  );
}
