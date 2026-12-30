"use server";

import { executar } from "@/lib/acoes";
import { registrarContato } from "@/lib/api";

export async function registrarCobranca(alunoId: string, texto: string) {
  return executar("cobrar_aluno", async () => {
    await registrarContato({ alunoId, tipo: "cobranca", texto });
  });
}
