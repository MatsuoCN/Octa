"use server";

import { executar } from "@/lib/acoes";
import { entrarNaListaDeEspera, matricularNaTurma, removerDaTurma } from "@/lib/api";

export async function adicionarAlunoNaTurma(turmaId: string, alunoId: string, espera: boolean) {
  return executar("editar_aluno", async () => {
    if (espera) await entrarNaListaDeEspera(turmaId, alunoId);
    else await matricularNaTurma(turmaId, alunoId);
  });
}

export async function tirarAlunoDaTurma(turmaId: string, alunoId: string) {
  return executar("editar_aluno", async () => {
    await removerDaTurma(turmaId, alunoId);
  });
}
