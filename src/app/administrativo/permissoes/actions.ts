"use server";

import { executar } from "@/lib/acoes";
import { salvarPermissao } from "@/lib/api";
import type { Acao } from "@/lib/permissoes";
import type { PerfilAcesso } from "@/types";

export async function mudarPermissao(perfil: PerfilAcesso, acao: Acao, permitido: boolean) {
  return executar("gerenciar_usuarios", async () => {
    await salvarPermissao(perfil, acao, permitido);
  });
}
