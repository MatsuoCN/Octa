"use client";

import { useState } from "react";
import { BotaoExportar } from "@/components/ui/BotaoExportar";
import { BOTAO } from "@/components/ui/Botao";
import type { AlunoImportado, Correcao } from "@/lib/importacao/dados";

export type Existentes = Record<string, "aqui" | "outra_escola">;

interface Props {
  alunos: AlunoImportado[];
  unidos: number;
  existentes: Existentes;
  planos: { id: string; nome: string }[];
  mapaPlanos: Record<string, string>;
  onPlanos: (mapa: Record<string, string>) => void;
  onCorrigir: (chave: string, correcao: Correcao) => void;
}

export function Revisao({ alunos, unidos, existentes, planos, mapaPlanos, onPlanos, onCorrigir }: Props) {
  const comErro = alunos.filter((a) => a.erros.length);
  const prontos = alunos.filter((a) => !a.erros.length && existentes[a.chave] !== "aqui");
  const comAviso = prontos.filter((a) => a.avisos.length);
  const conhecidos = new Set(planos.map((p) => p.nome));
  const desconhecidos = [...new Set(alunos.map((a) => a.plano).filter((p) => p && !conhecidos.has(p)))];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ["Prontos", prontos.length],
            ["Com aviso", comAviso.length],
            ["Com erro", comErro.length],
            ["Duplicados unidos", unidos],
          ] as const
        ).map(([rotulo, n]) => (
          <div key={rotulo} className="rounded-xl border border-line bg-surface p-4">
            <p className="text-sm text-muted">{rotulo}</p>
            <p className="font-display text-2xl font-bold">{n}</p>
          </div>
        ))}
      </div>

      {desconhecidos.map((nome) => (
        <label key={nome} className="flex flex-wrap items-center gap-2 rounded-lg bg-gold-soft p-3 text-sm">
          <span className="flex-1">
            Plano desconhecido: <strong>{nome}</strong>
          </span>
          <select
            className="min-h-11 rounded-lg border border-line bg-surface px-2"
            value={mapaPlanos[nome] ?? "novo"}
            onChange={(e) => onPlanos({ ...mapaPlanos, [nome]: e.target.value })}
          >
            <option value="novo">Criar plano novo com o valor encontrado</option>
            {planos.map((p) => (
              <option key={p.id} value={p.id}>
                É o mesmo que: {p.nome}
              </option>
            ))}
          </select>
        </label>
      ))}

      {comErro.length > 0 && (
        <section className="rounded-xl border border-line bg-surface">
          <h2 className="border-b border-line px-4 py-3 font-semibold">Erros (o que não for corrigido fica de fora)</h2>
          <ul className="divide-y divide-line">
            {comErro.map((a) => (
              <LinhaComErro key={a.chave} aluno={a} onCorrigir={onCorrigir} />
            ))}
          </ul>
          <div className="p-3">
            <BotaoExportar
              nome="erros-da-importacao"
              colunas={["Linha", "Nome", "CPF", "Telefone", "Erro"]}
              linhas={comErro.map((a) => [a.chave, a.nome, a.cpf, a.telefone, a.erros.join(" ")])}
            />
          </div>
        </section>
      )}

      {(comAviso.length > 0 || Object.keys(existentes).length > 0) && (
        <section className="rounded-xl border border-line bg-surface p-4 text-sm">
          <h2 className="font-semibold">Avisos</h2>
          <ul className="mt-2">
            {alunos
              .filter((a) => !a.erros.length)
              .flatMap((a) => [
                ...a.avisos.map((v) => `${a.nome}: ${v}`),
                ...(existentes[a.chave] === "aqui" ? [`${a.nome}: já está cadastrado nesta escola, não será recriado.`] : []),
                ...(existentes[a.chave] === "outra_escola" ? [`${a.nome}: já existe na federação, só ganha o vínculo com esta escola.`] : []),
              ])
              .map((texto) => (
                <li key={texto}>{texto}</li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function LinhaComErro({ aluno, onCorrigir }: { aluno: AlunoImportado; onCorrigir: Props["onCorrigir"] }) {
  const [nome, setNome] = useState(aluno.nome);
  const [cpf, setCpf] = useState(aluno.cpf);
  return (
    <li>
      <form
        className="flex flex-wrap items-center gap-2 px-4 py-3 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          onCorrigir(aluno.chave, { nome, cpf });
        }}
      >
        <span className="w-full text-accent">
          {aluno.chave} · {aluno.erros.join(" ")}
        </span>
        <input aria-label="Nome" placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} className="min-h-11 flex-1 rounded-lg border border-line bg-surface px-3" />
        <input aria-label="CPF" placeholder="CPF" value={cpf} onChange={(e) => setCpf(e.target.value)} className="min-h-11 w-40 rounded-lg border border-line bg-surface px-3" />
        <button type="submit" className={BOTAO.secundario}>
          Corrigir
        </button>
      </form>
    </li>
  );
}
