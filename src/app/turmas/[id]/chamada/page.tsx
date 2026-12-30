import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ExigePermissao } from "@/components/Permissao";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getAlunos, getChamadasDoDia, getInstrutores, getModalidades, getTurmas } from "@/lib/api";
import { formatarData } from "@/lib/formatadores";
import { momentoNaEscola } from "@/lib/horarioEscola";
import { DIAS_SEMANA } from "@/lib/turmas";
import type { Aluno, Modalidade } from "@/types";
import { Chamada, type AlunoChamada } from "./Chamada";

export const metadata: Metadata = { title: "Chamada" };

/** Chamada de presença (TURMAS-05) com substituição de instrutor (TURMAS-06). */
export default function ChamadaPage({ params }: PageProps<"/turmas/[id]/chamada">) {
  return (
    <ExigePermissao acao="fazer_chamada">
      <Link href="/turmas" className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        Turmas
      </Link>
      <Suspense fallback={<Esqueleto />}>
        <Conteudo params={params} />
      </Suspense>
    </ExigePermissao>
  );
}

function paraCard(aluno: Aluno, modalidade: Modalidade | undefined): AlunoChamada {
  const ultima = aluno.graduacoes.filter((g) => g.modalidadeId === modalidade?.id).at(-1);
  const nivel = modalidade?.niveis.find((n) => n.ordem === ultima?.nivel)?.nome ?? null;
  const experimental = aluno.status === "experimental";
  const atraso = aluno.status === "atraso";
  return {
    id: aluno.id,
    nome: aluno.nome,
    etiqueta: experimental ? "Experimental" : atraso ? "Em atraso" : nivel,
    alerta: atraso,
  };
}

async function buscar() {
  await connection();
  const hoje = momentoNaEscola(new Date()).data;
  try {
    const [turmas, modalidades, instrutores, alunos, chamadas] = await Promise.all([
      getTurmas(),
      getModalidades({ incluirDesativadas: true }),
      getInstrutores(),
      getAlunos(),
      getChamadasDoDia(hoje),
    ]);
    return { hoje, turmas, modalidades, instrutores, alunos, chamadas };
  } catch {
    return null;
  }
}

async function Conteudo({ params }: { params: PageProps<"/turmas/[id]/chamada">["params"] }) {
  const { id } = await params;
  const dados = await buscar();
  if (!dados) return <ErroAoCarregar mensagem="Não foi possível carregar a chamada." />;

  const turma = dados.turmas.find((t) => t.id === id);
  if (!turma) return <PageHeader titulo="Turma não encontrada" />;

  const modalidade = dados.modalidades.find((m) => m.id === turma.modalidadeId);
  const instrutor = dados.instrutores.find((i) => i.id === turma.instrutorId);
  const salva = dados.chamadas.find((c) => c.turmaId === turma.id);
  const podeVir = dados.alunos.filter((a) => a.status !== "trancado" && a.status !== "inativo");
  const naLista = podeVir.filter((a) => a.turmaIds.includes(turma.id) || salva?.alunoIds?.includes(a.id));

  return (
    <>
      <PageHeader
        titulo={`Chamada · ${modalidade?.nome ?? "Turma"}`}
        descricao={`Aula de ${DIAS_SEMANA[turma.diaSemana].nome}, ${turma.horario} · chamada de ${formatarData(dados.hoje)} · ${turma.sala} · ${instrutor?.nome ?? "Sem instrutor"}`}
      />
      <Chamada
        key={salva?.id ?? "nova"}
        turmaId={turma.id}
        data={dados.hoje}
        alunos={naLista.map((a) => paraCard(a, modalidade))}
        visitantes={podeVir.filter((a) => !naLista.includes(a)).map((a) => paraCard(a, modalidade))}
        instrutores={dados.instrutores.filter((i) => i.id !== turma.instrutorId)}
        presentesSalvos={salva ? (salva.alunoIds ?? []) : null}
        substitutoSalvo={salva?.substituidoId ? salva.instrutorId : null}
      />
    </>
  );
}
