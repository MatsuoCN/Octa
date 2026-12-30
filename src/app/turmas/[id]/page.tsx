import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { BOTAO } from "@/components/ui/Botao";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getAlunos, getModalidades, getTurmas } from "@/lib/api";
import { pode } from "@/lib/permissoes";
import { caminhoChamada, DIAS_SEMANA } from "@/lib/turmas";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { FormularioTurma } from "../FormularioTurma";
import { buscarOpcoesTurma } from "../opcoesTurma";
import { AlunosDaTurma } from "./AlunosDaTurma";

export const metadata: Metadata = { title: "Turma" };

export default function TurmaPage({ params }: PageProps<"/turmas/[id]">) {
  return (
    <>
      <Link href="/turmas" className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        Turmas
      </Link>
      <Suspense fallback={<Esqueleto />}>
        <Conteudo params={params} />
      </Suspense>
    </>
  );
}

async function buscar(id: string) {
  try {
    const [turmas, modalidades, alunos, perfil, opcoes] = await Promise.all([
      getTurmas(),
      getModalidades({ incluirDesativadas: true }),
      getAlunos(),
      buscarPerfilAtual(),
      buscarOpcoesTurma(),
    ]);
    return { turma: turmas.find((t) => t.id === id), modalidades, alunos, perfil, opcoes };
  } catch {
    return null;
  }
}

async function Conteudo({ params }: { params: PageProps<"/turmas/[id]">["params"] }) {
  const { id } = await params;
  const dados = await buscar(id);
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar a turma." />;
  const { turma, modalidades, alunos, perfil, opcoes } = dados;
  if (!turma) return <PageHeader titulo="Turma não encontrada" />;

  const modalidade = modalidades.find((m) => m.id === turma.modalidadeId);
  const resumo = (a: (typeof alunos)[number]) => ({ id: a.id, nome: a.nome });
  const ativos = alunos.filter((a) => a.status !== "trancado" && a.status !== "inativo");

  return (
    <>
      <PageHeader
        titulo={`${modalidade?.nome ?? "Turma"} · ${turma.horario}`}
        descricao={`${DIAS_SEMANA[turma.diaSemana].nome} · ${turma.sala} · ${turma.ocupacao}/${turma.capacidade} vagas`}
        acoes={
          <>
            {pode(perfil, "cadastrar_turma") && <FormularioTurma opcoes={opcoes} turma={turma} />}
            {pode(perfil, "fazer_chamada") && (
              <Link href={caminhoChamada(turma.id)} className={BOTAO.primario}>
                <ClipboardCheck className="size-4" aria-hidden />
                Fazer chamada
              </Link>
            )}
          </>
        }
      />
      <AlunosDaTurma
        turmaId={turma.id}
        lotada={turma.ocupacao >= turma.capacidade}
        podeEditar={pode(perfil, "editar_aluno")}
        alunos={ativos.filter((a) => a.turmaIds.includes(turma.id)).map(resumo)}
        candidatos={ativos
          .filter((a) => a.modalidadeIds.includes(turma.modalidadeId) && !a.turmaIds.includes(turma.id))
          .map(resumo)}
        espera={(turma.listaEspera ?? []).flatMap((aid) => alunos.filter((a) => a.id === aid).map(resumo))}
      />
    </>
  );
}
