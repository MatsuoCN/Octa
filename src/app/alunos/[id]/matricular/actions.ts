"use server";

import { executar } from "@/lib/acoes";
import { criarContrato, simularCupom, type NovoContrato } from "@/lib/api";

export async function matricular(dados: NovoContrato) {
  return executar("editar_aluno", async () => (await criarContrato(dados)).id);
}

export async function conferirCupom(codigo: string, planoId: string) {
  return simularCupom(codigo, planoId);
}
