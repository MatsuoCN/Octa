"use server";

import { executar } from "@/lib/acoes";
import { desfazerTroca, mudarContrato, trocarPlano, type AcaoContrato, type TrocaDePlano } from "@/lib/api";

export async function trocar(dados: TrocaDePlano) {
  return executar("trocar_plano", async () => (await trocarPlano(dados)).contratoId);
}

export async function desfazer(contratoId: string) {
  return executar("trocar_plano", async () => {
    await desfazerTroca(contratoId);
  });
}

export async function mudar(alunoId: string, acao: AcaoContrato) {
  return executar("editar_aluno", async () => {
    await mudarContrato(alunoId, acao);
  });
}
