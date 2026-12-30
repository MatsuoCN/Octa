"use server";

import { executar } from "@/lib/acoes";
import { salvarNotasDoAluno } from "@/lib/api";

export async function salvarNotas(alunoId: string, dados: { observacoes?: string; documento?: string }) {
  return executar("editar_aluno", async () => {
    await salvarNotasDoAluno(alunoId, dados);
  });
}
