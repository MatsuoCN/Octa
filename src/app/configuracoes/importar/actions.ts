"use server";

import { getArquivosDeExemplo } from "@/lib/api";

export async function buscarExemplos() {
  return getArquivosDeExemplo();
}
