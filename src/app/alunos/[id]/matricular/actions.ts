"use server";

import { executar } from "@/lib/acoes";
import { criarContrato, type NovoContrato } from "@/lib/api";

export async function matricular(dados: NovoContrato) {
  return executar("editar_aluno", async () => (await criarContrato(dados)).id);
}
