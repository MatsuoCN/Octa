"use client";

import { useState, useTransition } from "react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao } from "@/components/ui/Campo";
import { camposErrados, montarPrevia } from "@/lib/modeloContrato";
import type { Resultado } from "@/lib/acoes";

export interface ModeloEditavel {
  id: string;
  nome: string;
  texto: string;
}

interface Props {
  modelos: ModeloEditavel[];
  campos: string[];
  /** Alunos do mock para a pré-visualização, já com o valor de cada campo. */
  exemplos: { nome: string; valores: Record<string, string> }[];
  salvar: (id: string, texto: string) => Promise<Resultado>;
  podeMudar: boolean;
}

export function EditorDeModelo({ modelos, campos, exemplos, salvar, podeMudar }: Props) {
  const [id, setId] = useState(modelos[0]?.id ?? "");
  const [textos, setTextos] = useState(() => Object.fromEntries(modelos.map((m) => [m.id, m.texto])));
  const [aluno, setAluno] = useState("0");
  const [aviso, setAviso] = useState("");
  const [salvando, iniciar] = useTransition();
  const texto = textos[id] ?? "";
  const errados = camposErrados(texto, campos);

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <CampoSelecao id="modelo" rotulo="Modelo" vazio="Escolha" value={id} onChange={(e) => { setId(e.target.value); setAviso(""); }} opcoes={modelos.map((m) => ({ valor: m.id, rotulo: m.nome }))} />
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Texto
          <textarea
            rows={12}
            readOnly={!podeMudar}
            value={texto}
            onChange={(e) => {
              setTextos({ ...textos, [id]: e.target.value });
              setAviso("");
            }}
            className="rounded-lg border border-line bg-surface p-3 text-base font-normal"
          />
        </label>
        <p className="text-sm text-muted">Campos: {campos.map((c) => `{${c}}`).join(" ")}</p>
        {errados.length > 0 && <p role="alert" className="text-sm text-accent">Campo que não existe: {errados.join(", ")}</p>}
        {podeMudar && (
          <button
            type="button"
            disabled={salvando || !id}
            className={`${BOTAO.primario} self-start`}
            onClick={() =>
              iniciar(async () => {
                const r = await salvar(id, texto);
                setAviso(r.ok ? "Salvo." : r.mensagem);
              })
            }
          >
            Salvar modelo
          </button>
        )}
        <p role="status" className="text-sm text-muted">{aviso}</p>
      </div>
      <div className="flex flex-col gap-3">
        <CampoSelecao id="exemplo" rotulo="Pré-visualizar com" vazio="Escolha" value={aluno} onChange={(e) => setAluno(e.target.value)} opcoes={exemplos.map((e, i) => ({ valor: String(i), rotulo: e.nome }))} />
        <p className="rounded-xl border border-line bg-surface p-4 whitespace-pre-wrap">
          {montarPrevia(texto, exemplos[Number(aluno)]?.valores ?? {}).map((t, i) =>
            t.errado ? (
              <mark key={i} className="rounded bg-accent-soft px-1 text-accent">{t.texto}</mark>
            ) : (
              <span key={i}>{t.texto}</span>
            ),
          )}
        </p>
      </div>
    </div>
  );
}
