"use server";

import { executar } from "@/lib/acoes";
import { salvarFormaAceita } from "@/lib/api";
import type { FormaPagamento } from "@/types";

export async function alternarForma(forma: FormaPagamento, aceita: boolean) {
  return executar("configurar_modalidades", async () => {
    await salvarFormaAceita(forma, aceita);
  });
}
