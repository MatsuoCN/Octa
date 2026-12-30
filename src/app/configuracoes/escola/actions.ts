"use server";

import { executar } from "@/lib/acoes";
import { salvarDadosDaEscola } from "@/lib/api";

export async function salvarEscola(dados: Parameters<typeof salvarDadosDaEscola>[0]) {
  return executar("ver_configuracoes", async () => {
    await salvarDadosDaEscola(dados);
  });
}
