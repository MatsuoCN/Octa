import { getInstrutores, getPlanos } from "@/lib/api";
import type { Opcoes } from "./TelaCadastro";

/** Opções que dependem de outros cadastros, por cadastro e campo. */
export async function buscarOpcoes(nome: string): Promise<Opcoes> {
  if (nome === "usuarios") {
    return { instrutorId: (await getInstrutores()).map((i) => ({ valor: i.id, rotulo: i.nome })) };
  }
  if (nome === "cupons") {
    return { planoIds: (await getPlanos()).map((p) => ({ valor: p.id, rotulo: p.nome })) };
  }
  return {};
}
