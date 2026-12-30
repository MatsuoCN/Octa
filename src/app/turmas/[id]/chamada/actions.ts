"use server";

import { executar } from "@/lib/acoes";
import { ApiError, getTurma, salvarChamada } from "@/lib/api";

export interface ChamadaPreenchida {
  turmaId: string;
  data: string;
  alunoIds: string[];
  /** Preenchido quando a aula foi dada por outro instrutor. */
  substitutoId: string | null;
}

export async function salvar(chamada: ChamadaPreenchida) {
  return executar("fazer_chamada", async () => {
    const turma = await getTurma(chamada.turmaId);
    if (chamada.substitutoId === turma.instrutorId) {
      throw new ApiError("O substituto precisa ser outro instrutor.", 422, "/chamadas");
    }
    await salvarChamada({
      turmaId: turma.id,
      data: chamada.data,
      alunoIds: chamada.alunoIds,
      presentes: chamada.alunoIds.length,
      instrutorId: chamada.substitutoId ?? turma.instrutorId,
      substituidoId: chamada.substitutoId ? turma.instrutorId : null,
    });
  });
}
