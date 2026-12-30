"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { COOKIE_ESCOLA, getEscolaAtual, getUsuarioAtual } from "@/lib/api";

export async function trocarEscola(escolaId: string) {
  const usuario = await getUsuarioAtual();
  // Só as escolas do próprio usuário.
  if (!usuario.escolaIds?.includes(escolaId) || (await getEscolaAtual()).id === escolaId) return;
  (await cookies()).set(COOKIE_ESCOLA, escolaId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/", "layout");
}
