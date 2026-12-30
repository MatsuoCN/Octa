"use server";

import { executar } from "@/lib/acoes";
import { desfazerPagamento, fecharCaixa, lancarPagamento, reabrirCaixa, registrarContato, type NovoPagamento } from "@/lib/api";
import { buscarUsuarioExibido } from "@/lib/usuarioAtual";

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

export async function fechar(dinheiroContado: number, justificativa: string) {
  return executar("fechar_caixa", async () => {
    await fecharCaixa({ dinheiroContado, justificativa, por: (await buscarUsuarioExibido()).nome });
  });
}

export async function reabrir() {
  return executar("reabrir_caixa", async () => {
    await reabrirCaixa((await buscarUsuarioExibido()).nome);
  });
}

export async function simularPagamentoPix(parcelaId: string, valor: number) {
  return executar("lancar_pagamento", async () => {
    await lancarPagamento({ parcelaId, valor, formaPagamento: "pix" });
  });
}
