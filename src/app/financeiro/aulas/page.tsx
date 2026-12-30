import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getChamadas, getInstrutores, getTurmas } from "@/lib/api";
import { momentoNaEscola } from "@/lib/horarioEscola";
import { Aulas } from "./Aulas";

export const metadata: Metadata = { title: "Aulas por instrutor" };

export default function AulasPage() {
  return (
    <Suspense fallback={<Esqueleto formato="tabela" />}>
      <Conteudo />
    </Suspense>
  );
}

async function buscar() {
  await connection();
  const ate = momentoNaEscola(new Date()).data;
  const de = new Date(Date.parse(`${ate}T12:00:00Z`) - 27 * 86_400_000).toISOString().slice(0, 10);
  try {
    const [turmas, chamadas, instrutores] = await Promise.all([getTurmas(), getChamadas(de, ate), getInstrutores()]);
    return { turmas, chamadas, instrutores, de, ate };
  } catch {
    return null;
  }
}

async function Conteudo() {
  const d = await buscar();
  if (!d) return <ErroAoCarregar mensagem="Não foi possível carregar as aulas." />;
  return <Aulas turmas={d.turmas} chamadas={d.chamadas} instrutores={d.instrutores} de={d.de} ate={d.ate} />;
}
