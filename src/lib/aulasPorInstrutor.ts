/** Aulas por instrutor (FINANCEIRO-07), em função pura. */
import { diaDaSemanaDaData } from "@/lib/horarioEscola";
import type { AulasPorInstrutor, RegistroChamada, Turma } from "@/types";

/** Previstas vêm da grade; substituições vêm das chamadas salvas. */
export function contarAulas(turmas: Turma[], chamadas: RegistroChamada[], instrutorIds: string[], de: string, ate: string): AulasPorInstrutor[] {
  const porDia = new Map<number, Turma[]>();
  for (const t of turmas) porDia.set(t.diaSemana, [...(porDia.get(t.diaSemana) ?? []), t]);

  const previstas = new Map<string, number>();
  for (let ms = Date.parse(`${de}T12:00:00Z`); ms <= Date.parse(`${ate}T12:00:00Z`); ms += 86_400_000) {
    const dia = diaDaSemanaDaData(new Date(ms).toISOString().slice(0, 10));
    for (const t of dia === null ? [] : (porDia.get(dia) ?? [])) previstas.set(t.instrutorId, (previstas.get(t.instrutorId) ?? 0) + 1);
  }

  const trocas = chamadas.filter((c) => c.substituidoId && c.data >= de && c.data <= ate);
  return instrutorIds.map((instrutorId) => ({
    instrutorId,
    previstas: previstas.get(instrutorId) ?? 0,
    comoSubstituto: trocas.filter((c) => c.instrutorId === instrutorId).length,
    substituido: trocas.filter((c) => c.substituidoId === instrutorId).length,
  }));
}

export const aulasDadas = (a: AulasPorInstrutor) => a.previstas + a.comoSubstituto - a.substituido;
