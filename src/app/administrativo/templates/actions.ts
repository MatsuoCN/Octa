"use server";

import { executar } from "@/lib/acoes";
import { salvarTemplate } from "@/lib/api";

export async function salvarModelo(id: string, texto: string) {
  return executar("configurar_modalidades", async () => {
    await salvarTemplate(id, texto);
  });
}
