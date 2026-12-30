"use client";

import { useState, useTransition } from "react";
import { Paperclip } from "lucide-react";
import { BOTAO } from "@/components/ui/Botao";
import { salvarNotas } from "./perfilActions";

export function Notas({
  alunoId,
  observacoes,
  documentos,
  podeEditar,
}: {
  alunoId: string;
  observacoes: string;
  documentos: string[];
  podeEditar: boolean;
}) {
  const [texto, setTexto] = useState(observacoes);
  const [salvo, setSalvo] = useState(observacoes);
  const [aviso, setAviso] = useState("");
  const [, iniciar] = useTransition();

  function salvar(dados: { observacoes?: string; documento?: string }) {
    iniciar(async () => {
      const r = await salvarNotas(alunoId, dados);
      setAviso(r.ok ? "Salvo." : r.mensagem);
      if (r.ok && dados.observacoes !== undefined) setSalvo(dados.observacoes);
    });
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="rounded-xl border border-line bg-surface p-4">
        <h2 className="font-semibold">Documentos</h2>
        <ul className="my-2 text-sm">
          {documentos.length === 0 && <li className="text-muted">Nenhum documento anexado.</li>}
          {documentos.map((d, i) => (
            <li key={`${d}${i}`}>{d}</li>
          ))}
        </ul>
        {podeEditar && (
          <label className={`${BOTAO.secundario} cursor-pointer focus-within:outline-2`}>
            <Paperclip className="size-4" aria-hidden />
            Anexar
            <input type="file" className="sr-only" onChange={(e) => e.target.files?.[0] && salvar({ documento: e.target.files[0].name })} />
          </label>
        )}
      </section>
      <section className="rounded-xl border border-line bg-surface p-4">
        <label htmlFor="obs" className="font-semibold">
          Observações
        </label>
        <textarea
          id="obs"
          rows={5}
          readOnly={!podeEditar}
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setAviso("");
          }}
          onBlur={() => texto !== salvo && salvar({ observacoes: texto })}
          className="mt-2 w-full rounded-lg border border-line bg-surface p-3"
        />
        <p role="status" className="text-sm text-muted">
          {aviso || (podeEditar ? "Salva sozinho ao sair do campo." : "")}
        </p>
      </section>
    </div>
  );
}
