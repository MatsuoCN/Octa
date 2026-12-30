import type { Turma } from "@/types";

type Horario = Pick<Turma, "diaSemana" | "horario" | "duracaoMinutos">;

const emMinutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

function sobrepoe(a: Horario, b: Horario): boolean {
  if (a.diaSemana !== b.diaSemana) return false;
  const [ia, ib] = [emMinutos(a.horario), emMinutos(b.horario)];
  return ia < ib + b.duracaoMinutos && ib < ia + a.duracaoMinutos;
}

/** Turmas ativas que já usam a sala ou o instrutor no mesmo horário (TURMAS-03). */
export function conflitosDeTurma(nova: Horario & Pick<Turma, "sala" | "instrutorId"> & { id?: string }, turmas: Turma[]) {
  const juntas = turmas.filter((t) => !t.inativa && t.id !== nova.id && sobrepoe(nova, t));
  return {
    sala: juntas.some((t) => t.sala === nova.sala),
    instrutor: juntas.some((t) => t.instrutorId === nova.instrutorId),
  };
}
