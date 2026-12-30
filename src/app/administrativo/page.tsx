import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { ITENS_ADMINISTRATIVO } from "@/lib/menuAdministrativo";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";

export const metadata: Metadata = { title: "Administrativo" };

export default function AdministrativoPage() {
  return (
    <>
      <PageHeader titulo="Administrativo" descricao="Cadastros da escola." />
      <Suspense fallback={<Esqueleto formato="cards" />}>
        <Cards />
      </Suspense>
    </>
  );
}

async function Cards() {
  const perfil = await buscarPerfilAtual();
  return (
    <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
      {ITENS_ADMINISTRATIVO.filter((i) => !i.permissao || pode(perfil, i.permissao)).map((i) => (
        <li key={i.href}>
          <Link href={i.href} className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-surface p-4 transition-colors hover:bg-surface-2">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{i.titulo}</span>
              <span className="block text-sm text-muted">{i.descricao}</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
