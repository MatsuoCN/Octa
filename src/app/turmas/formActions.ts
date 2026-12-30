"use server";

import { executar } from "@/lib/acoes";
import { ApiError, desativarTurma, getTurmas, salvarTurma } from "@/lib/api";
import { conflitosDeTurma } from "@/lib/conflitoTurma";
import type { DiaSemana } from "@/types";

export interface CamposTurma {
  id?: string;
  modalidadeId: string;
  diaSemana: string;
  horario: string;
  duracaoMinutos: string;
  capacidade: string;
  instrutorId: string;
  sala: string;
}

export async function salvarFormularioTurma(c: CamposTurma) {
  return executar("cadastrar_turma", async () => {
    const dados = {
      id: c.id,
      modalidadeId: c.modalidadeId,
      diaSemana: Number(c.diaSemana) as DiaSemana,
      horario: c.horario,
      duracaoMinutos: Number(c.duracaoMinutos),
      capacidade: Number(c.capacidade),
      instrutorId: c.instrutorId,
      sala: c.sala,
    };
    const conflito = conflitosDeTurma(dados, await getTurmas());
    if (conflito.sala || conflito.instrutor) throw new ApiError("Sala ou instrutor em conflito.", 409, "/turmas");
    return (await salvarTurma(dados)).id;
  });
}

export async function desativar(turmaId: string, destinoId: string | null) {
  return executar("cadastrar_turma", async () => {
    await desativarTurma(turmaId, destinoId);
  });
}
