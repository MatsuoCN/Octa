"use server";

import { executar } from "@/lib/acoes";
import { desfazerPagamento, lancarPagamento, registrarContato, type NovoPagamento } from "@/lib/api";

export async function registrarCobranca(alunoId: string, texto: string) {
  return executar("cobrar_aluno", async () => {
    await registrarContato({ alunoId, tipo: "cobranca", texto });
  });
}

export async function lancar(dados: NovoPagamento) {
  return executar("lancar_pagamento", async () => (await lancarPagamento(dados)).id);
}

export async function desfazer(pagamentoId: string) {
  return executar("lancar_pagamento", async () => {
    await desfazerPagamento(pagamentoId);
  });
}
