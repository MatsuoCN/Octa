import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getAlunos, getModalidades, getModalidadesDesativadas } from "@/lib/api";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { ListaModalidades, type LinhaModalidade } from "./ListaModalidades";

export const metadata: Metadata = { title: "Modalidades" };

/** Administrativo › Modalidades (ADMIN-04): as 8 modalidades da escola e seus níveis. */
export default function ModalidadesPage() {
  return (
    <>
      <Link href="/administrativo" className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        Administrativo
      </Link>
      <PageHeader
        titulo="Modalidades"
        descricao="Ative só o que a escola oferece. Modalidade desativada some da grade, dos filtros e da matrícula."
      />
      <Suspense fallback={<Carregando />}>
        <Conteudo />
      </Suspense>
    </>
  );
}

async function buscarDados() {
  try {
    const [modalidades, desativadas, alunos, perfil] = await Promise.all([
      getModalidades({ incluirDesativadas: true }),
      getModalidadesDesativadas(),
      getAlunos(),
      buscarPerfilAtual(),
    ]);
    return { modalidades, desativadas: new Set(desativadas), alunos, perfil };
  } catch {
    return null;
  }
}

async function Conteudo() {
  const dados = await buscarDados();
  if (!dados) {
    return (
      <p className="mt-6 rounded-xl border border-line bg-surface p-6 text-sm text-muted">
        Não foi possível carregar as modalidades. Verifique o backend ou use os dados mockados.
      </p>
    );
  }

  const linhas: LinhaModalidade[] = dados.modalidades.map((m) => ({
    id: m.id,
    nome: m.nome,
    cor: m.cor,
    ativa: !dados.desativadas.has(m.id),
    alunos: dados.alunos.filter((a) => a.modalidadeIds.includes(m.id)).length,
    niveis: m.niveis,
  }));

  return <ListaModalidades linhas={linhas} podeEditar={pode(dados.perfil, "configurar_modalidades")} />;
}

function Carregando() {
  return (
    <div className="mt-6 flex flex-col gap-3" aria-busy="true" aria-label="Carregando modalidades">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl border border-line bg-surface" />
      ))}
    </div>
  );
}
