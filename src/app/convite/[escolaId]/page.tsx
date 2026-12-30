import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OctaMark } from "@/components/OctaMark";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getEscolas } from "@/lib/api";
import { FormularioConvite } from "./FormularioConvite";

export const metadata: Metadata = { title: "Cadastro de aluno" };

/** Página pública, sem menu (ALUNOS-05). */
export default function ConvitePage({ params }: PageProps<"/convite/[escolaId]">) {
  return (
    <div data-tela-cheia className="mx-auto flex max-w-md flex-col gap-4">
      <p className="flex items-center gap-2 font-display text-lg font-bold">
        <OctaMark size={28} /> Octa
      </p>
      <Suspense fallback={<Esqueleto />}>
        <Conteudo params={params} />
      </Suspense>
    </div>
  );
}

async function Conteudo({ params }: { params: PageProps<"/convite/[escolaId]">["params"] }) {
  const { escolaId } = await params;
  const escola = (await getEscolas()).find((e) => e.id === escolaId);
  if (!escola) notFound();
  return (
    <>
      <h1 className="font-display text-2xl font-bold">Cadastro · {escola.nome}</h1>
      <FormularioConvite escolaId={escola.id} />
    </>
  );
}
