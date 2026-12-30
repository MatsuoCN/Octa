"use client";

import { useState, useTransition } from "react";
import { Check, UserPlus } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao } from "@/components/ui/Campo";
import { Janela } from "@/components/ui/Janela";
import { salvar } from "./actions";

export interface AlunoChamada {
  id: string;
  nome: string;
  /** Nível de graduação, "Experimental" ou "Em atraso". */
  etiqueta: string | null;
  alerta: boolean;
}

interface Props {
  turmaId: string;
  data: string;
  alunos: AlunoChamada[];
  /** Quem pode entrar só nesta aula. */
  visitantes: AlunoChamada[];
  instrutores: { id: string; nome: string }[];
  presentesSalvos: string[] | null;
  substitutoSalvo: string | null;
}

export function Chamada({ turmaId, data, alunos, visitantes, instrutores, presentesSalvos, substitutoSalvo }: Props) {
  const [lista, setLista] = useState(alunos);
  const [presentes, setPresentes] = useState(() => new Set(presentesSalvos ?? []));
  const [substituida, setSubstituida] = useState(substitutoSalvo !== null);
  const [substituto, setSubstituto] = useState(substitutoSalvo ?? "");
  const [escolhendo, setEscolhendo] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [salvando, iniciar] = useTransition();

  function alternar(id: string) {
    setAviso(null);
    const novo = new Set(presentes);
    if (!novo.delete(id)) novo.add(id);
    setPresentes(novo);
  }

  function enviar() {
    if (substituida && !substituto) {
      setAviso({ ok: false, texto: "Escolha quem deu a aula." });
      return;
    }
    iniciar(async () => {
      const r = await salvar({ turmaId, data, alunoIds: [...presentes], substitutoId: substituida ? substituto : null });
      setAviso(r.ok ? { ok: true, texto: "Chamada salva." } : { ok: false, texto: r.mensagem });
    });
  }

  const paraEntrar = visitantes.filter((v) => !lista.some((a) => a.id === v.id));

  return (
    <div className="mt-6 flex flex-col gap-4">
      <p className="font-display text-4xl font-bold tabular-nums" aria-live="polite">
        {presentes.size}/{lista.length}
        <span className="ml-2 font-sans text-base font-normal text-muted">presentes</span>
      </p>

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-end">
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            className="size-5 accent-[var(--accent)]"
            checked={substituida}
            onChange={(e) => setSubstituida(e.target.checked)}
          />
          Aula dada por outro instrutor
        </label>
        <div className="sm:w-64">
          <CampoSelecao
            id="substituto"
            rotulo="Substituto"
            vazio="Escolha"
            disabled={!substituida}
            value={substituto}
            onChange={(e) => setSubstituto(e.target.value)}
            opcoes={instrutores.map((i) => ({ valor: i.id, rotulo: i.nome }))}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={BOTAO.secundario} onClick={() => setPresentes(new Set(lista.map((a) => a.id)))}>
          <Check className="size-4" aria-hidden />
          Marcar todos
        </button>
        <button type="button" className={BOTAO.secundario} onClick={() => setEscolhendo(true)}>
          <UserPlus className="size-4" aria-hidden />
          Aluno experimental
        </button>
      </div>

      <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
        {lista.map((a) => {
          const presente = presentes.has(a.id);
          return (
            <li key={a.id}>
              <button
                type="button"
                aria-pressed={presente}
                onClick={() => alternar(a.id)}
                className={`flex min-h-16 w-full items-center gap-3 rounded-xl border p-3 text-left ${
                  presente ? "border-ok bg-ok-soft" : "border-line bg-surface"
                }`}
              >
                <Avatar nome={a.nome} tamanho="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{a.nome}</span>
                  {a.etiqueta && (
                    <span className={`text-xs ${a.alerta ? "font-semibold text-accent" : "text-muted"}`}>{a.etiqueta}</span>
                  )}
                </span>
                {presente && <Check className="size-5 text-ok" aria-label="Presente" />}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Preso no rodapé, sempre à mão no celular. */}
      <div className="sticky bottom-0 -mx-4 flex items-center gap-3 border-t border-line bg-bg px-4 py-3 md:mx-0 md:px-0">
        <button type="button" onClick={enviar} disabled={salvando} className={`${BOTAO.primario} flex-1 md:flex-none`}>
          {salvando ? "Salvando…" : presentesSalvos ? "Salvar correção" : "Salvar chamada"}
        </button>
        {aviso && (
          <p role="status" className={`text-sm font-semibold ${aviso.ok ? "text-ok" : "text-accent"}`}>
            {aviso.texto}
          </p>
        )}
      </div>

      <Janela aberta={escolhendo} onFechar={() => setEscolhendo(false)} titulo="Aluno experimental">
        {paraEntrar.length === 0 ? (
          <p className="text-sm text-muted">Cadastre o aluno em Alunos para adicioná-lo à aula.</p>
        ) : (
          <ul className="divide-y divide-line">
            {paraEntrar.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  className="min-h-11 w-full text-left font-semibold hover:underline"
                  onClick={() => {
                    setLista([...lista, v]);
                    setPresentes(new Set([...presentes, v.id]));
                    setEscolhendo(false);
                  }}
                >
                  {v.nome}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Janela>
    </div>
  );
}
