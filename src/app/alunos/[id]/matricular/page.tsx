import type { Metadata } from "next";
import { Suspense } from "react";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getModalidades } from "@/lib/api";
import { buscarFormasAceitas } from "@/app/financeiro/pagamentos";
import { buscarDadosDoAluno } from "../dadosAluno";
import { Matricula } from "./Matricula";

export const metadata: Metadata = { title: "Matricular" };

export default function MatricularPage({ params }: PageProps<"/alunos/[id]/matricular">) {
  return (
    <Suspense fallback={<Esqueleto />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: PageProps<"/alunos/[id]/matricular">["params"] }) {
  const { id } = await params;
  const [d, formas] = await Promise.all([buscarDadosDoAluno(id), buscarFormasAceitas()]);
  if (!d) return <ErroAoCarregar mensagem="Não foi possível abrir a matrícula." />;
  if (!d.podeEditar) return <p className="text-muted">Seu perfil não pode matricular.</p>;
  if (d.contratos.some((c) => c.status !== "encerrado")) return <p className="text-muted">Este aluno já tem contrato.</p>;
  const ativas = await getModalidades().catch(() => []);
  return (
    <Matricula
      alunoId={d.aluno.id}
      hoje={d.hoje}
      planos={d.planos.filter((p) => p.ativo)}
      modalidades={ativas.map((m) => ({ id: m.id, nome: m.nome }))}
      turmas={d.turmas}
      formas={formas}
    />
  );
}
