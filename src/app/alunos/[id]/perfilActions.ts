"use server";

import { executar } from "@/lib/acoes";
import { concederCredito, salvarNotasDoAluno } from "@/lib/api";

export async function salvarNotas(alunoId: string, dados: { observacoes?: string; documento?: string }) {
  return executar("editar_aluno", async () => {
    await salvarNotasDoAluno(alunoId, dados);
  });
}

export async function darCredito(alunoId: string, valor: number) {
  return executar("lancar_pagamento", async () => {
    await concederCredito(alunoId, valor);
  });
}
