"use server";

import { executar } from "@/lib/acoes";
import { desfazerTroca, trocarPlano, type TrocaDePlano } from "@/lib/api";

export async function trocar(dados: TrocaDePlano) {
  return executar("editar_aluno", async () => (await trocarPlano(dados)).contratoId);
}

export async function desfazer(contratoId: string) {
  return executar("editar_aluno", async () => {
    await desfazerTroca(contratoId);
  });
}
