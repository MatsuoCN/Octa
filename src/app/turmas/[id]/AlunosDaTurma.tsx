"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { UserMinus, UserPlus } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao } from "@/components/ui/Campo";
import { Vazio } from "@/components/ui/Vazio";
import { adicionarAlunoNaTurma, tirarAlunoDaTurma } from "./actions";

interface Pessoa {
  id: string;
  nome: string;
}

interface Props {
  turmaId: string;
  lotada: boolean;
  podeEditar: boolean;
  alunos: Pessoa[];
  /** Alunos da modalidade que ainda não estão na turma. */
  candidatos: Pessoa[];
  espera: Pessoa[];
}

export function AlunosDaTurma({ turmaId, lotada, podeEditar, alunos, candidatos, espera }: Props) {
  const [escolhido, setEscolhido] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  function fazer(acao: () => ReturnType<typeof tirarAlunoDaTurma>) {
    setErro(null);
    iniciar(async () => {
      const r = await acao();
      if (!r.ok) setErro(r.mensagem);
      else setEscolhido("");
    });
  }

  const linha = (a: Pessoa, detalhe?: string) => (
    <li key={a.id} className="flex items-center gap-3 px-4 py-2">
      <Avatar nome={a.nome} tamanho="sm" />
      <Link href={`/alunos/${a.id}`} className="min-w-0 flex-1 truncate font-semibold hover:underline">
        {a.nome}
        {detalhe && <span className="ml-2 text-xs font-normal text-muted">{detalhe}</span>}
      </Link>
      {podeEditar && (
        <button
          type="button"
          disabled={salvando}
          onClick={() => fazer(() => tirarAlunoDaTurma(turmaId, a.id))}
          className="inline-flex size-11 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-accent disabled:opacity-50"
          aria-label={`Tirar ${a.nome}`}
          title="Tirar"
        >
          <UserMinus className="size-4" aria-hidden />
        </button>
      )}
    </li>
  );

  return (
    <div className="mt-6 flex flex-col gap-4">
      {podeEditar && (
        <form
          className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            if (escolhido) fazer(() => adicionarAlunoNaTurma(turmaId, escolhido, lotada));
          }}
        >
          <div className="flex-1">
            <CampoSelecao
              id="aluno"
              rotulo={lotada ? "Turma lotada: colocar na lista de espera" : "Adicionar aluno da modalidade"}
              vazio={candidatos.length ? "Escolha o aluno" : "Ninguém para adicionar"}
              opcoes={candidatos.map((a) => ({ valor: a.id, rotulo: a.nome }))}
              value={escolhido}
              onChange={(e) => setEscolhido(e.target.value)}
            />
          </div>
          <button type="submit" disabled={!escolhido || salvando} className={BOTAO.primario}>
            <UserPlus className="size-4" aria-hidden />
            {lotada ? "Lista de espera" : "Adicionar"}
          </button>
        </form>
      )}
      {erro && (
        <p role="alert" className="text-sm text-accent">
          {erro}
        </p>
      )}

      {alunos.length === 0 ? (
        <Vazio titulo="Nenhum aluno nesta turma" texto="Adicione um aluno da modalidade para começar." />
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">{alunos.map((a) => linha(a))}</ul>
      )}

      {espera.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-bold">Lista de espera</h2>
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-surface">
            {espera.map((a, i) => linha(a, `${i + 1}º da fila`))}
          </ul>
        </section>
      )}
    </div>
  );
}
