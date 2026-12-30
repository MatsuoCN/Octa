"use server";

import { executar } from "@/lib/acoes";
import { registrarContato } from "@/lib/api";
import type { Contato } from "@/types";

export async function registrar(alunoId: string, tipo: Contato["tipo"], texto: string) {
  return executar("cobrar_aluno", async () => {
    await registrarContato({ alunoId, tipo, texto });
  });
}
