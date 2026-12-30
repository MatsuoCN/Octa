"use server";

import { executar } from "@/lib/acoes";
import { salvarAjustes } from "@/lib/api";
import type { Ajustes } from "@/types";

export async function salvar(dados: Partial<Ajustes>) {
  return executar("ver_configuracoes", async () => {
    await salvarAjustes(dados);
  });
}
