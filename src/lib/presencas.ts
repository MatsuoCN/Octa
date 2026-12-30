/** Regras do relatório de presença (TURMAS-07), em funções puras. */
import type { Aluno, RegistroChamada } from "@/types";

export interface Frequencia {
  alunoId: string;
  nome: string;
  previstas: number;
  presencas: number;
  percentual: number;
}

/** Aulas previstas = chamadas feitas das turmas em que o aluno está. */
export function frequenciaPorAluno(alunos: Aluno[], chamadas: RegistroChamada[]): Frequencia[] {
  return alunos
    .map((a) => {
      const dele = chamadas.filter((c) => a.turmaIds.includes(c.turmaId) || c.alunoIds?.includes(a.id));
      const presencas = dele.filter((c) => c.alunoIds?.includes(a.id)).length;
      return {
        alunoId: a.id,
        nome: a.nome,
        previstas: dele.length,
        presencas,
        percentual: dele.length ? Math.round((presencas / dele.length) * 100) : 0,
      };
    })
    .filter((f) => f.previstas > 0)
    .sort((a, b) => a.percentual - b.percentual || a.nome.localeCompare(b.nome, "pt-BR"));
}

export function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / 86_400_000);
}

export interface Faltante {
  alunoId: string;
  nome: string;
  telefone: string;
  /** null quando não há presença registrada. */
  ultimaPresenca: string | null;
}

/** Alunos em turma sem presença há mais de `dias` dias. */
export function faltantes(alunos: Aluno[], chamadas: RegistroChamada[], hoje: string, dias: number): Faltante[] {
  return alunos
    .filter((a) => a.turmaIds.length > 0 && a.status !== "trancado" && a.status !== "inativo")
    .map((a) => ({
      alunoId: a.id,
      nome: a.nome,
      telefone: a.telefone,
      ultimaPresenca:
        chamadas.filter((c) => c.alunoIds?.includes(a.id)).map((c) => c.data).sort().at(-1) ?? null,
    }))
    .filter((f) => f.ultimaPresenca === null || diasEntre(f.ultimaPresenca, hoje) > dias)
    .sort((a, b) => (a.ultimaPresenca ?? "").localeCompare(b.ultimaPresenca ?? ""));
}
