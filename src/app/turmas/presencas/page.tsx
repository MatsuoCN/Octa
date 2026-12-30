import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { PageHeader } from "@/components/PageHeader";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getAlunos, getChamadas, getModalidades, getTurmas } from "@/lib/api";
import { momentoNaEscola } from "@/lib/horarioEscola";
import { DIAS_SEMANA } from "@/lib/turmas";
import { Relatorio } from "./Relatorio";

export const metadata: Metadata = { title: "Presenças" };

export default function PresencasPage() {
  return (
    <>
      <PageHeader titulo="Presenças" descricao="Frequência por aluno e quem parou de vir." />
      <Suspense fallback={<Esqueleto formato="tabela" />}>
        <Conteudo />
      </Suspense>
    </>
  );
}

async function buscar() {
  await connection();
  const hoje = momentoNaEscola(new Date()).data;
  const inicio = new Date(Date.parse(`${hoje}T12:00:00Z`) - 28 * 86_400_000).toISOString().slice(0, 10);
  try {
    const [alunos, chamadas, turmas, modalidades] = await Promise.all([
      getAlunos(),
      getChamadas(inicio, hoje),
      getTurmas(),
      getModalidades(),
    ]);
    return { hoje, inicio, alunos, chamadas, turmas, modalidades };
  } catch {
    return null;
  }
}

async function Conteudo() {
  const d = await buscar();
  if (!d) return <ErroAoCarregar mensagem="Não foi possível carregar as presenças." />;
  return (
    <Relatorio
      hoje={d.hoje}
      inicio={d.inicio}
      alunos={d.alunos}
      chamadas={d.chamadas}
      turmas={d.turmas.map((t) => ({
        id: t.id,
        modalidadeId: t.modalidadeId,
        rotulo: `${d.modalidades.find((m) => m.id === t.modalidadeId)?.nome ?? "Turma"} · ${DIAS_SEMANA[t.diaSemana].curto} ${t.horario}`,
      }))}
      modalidades={d.modalidades.map((m) => ({ valor: m.id, rotulo: m.nome }))}
    />
  );
}
