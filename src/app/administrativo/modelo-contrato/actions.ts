"use server";

import { executar } from "@/lib/acoes";
import { salvarModeloContrato } from "@/lib/api";

export async function salvarModelo(id: string, texto: string) {
  return executar("configurar_modalidades", async () => {
    await salvarModeloContrato(id, texto);
  });
}
