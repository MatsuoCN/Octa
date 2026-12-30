/**
 * Base das Server Actions: confere a permissão, executa, atualiza as telas e
 * devolve um resultado com mensagem amigável. Só roda no servidor.
 */
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api";
import { pode, type Acao } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";

export type Resultado = { ok: true; id?: string } | { ok: false; mensagem: string };

export async function executar(acao: Acao, fn: () => Promise<string | void>): Promise<Resultado> {
  if (!pode(await buscarPerfilAtual(), acao)) return { ok: false, mensagem: "Seu perfil não pode fazer isso." };
  try {
    const id = await fn();
    revalidatePath("/", "layout");
    return { ok: true, id: id || undefined };
  } catch (erro) {
    const mensagem =
      erro instanceof ApiError && erro.status !== 0 ? erro.message : "Não foi possível salvar agora. Tente de novo.";
    return { ok: false, mensagem };
  }
}
