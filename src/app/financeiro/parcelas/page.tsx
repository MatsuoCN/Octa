import type { Metadata } from "next";
import { Suspense } from "react";
import { ErroAoCarregar } from "@/components/ui/Erro";
import { Esqueleto } from "@/components/ui/Esqueleto";
import { getAlunos, getEscolaAtual, getParcelas, getTemplates } from "@/lib/api";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import { linkDePagamento, preencher, whatsappComTexto } from "@/lib/mensagens";
import { primeiroNome } from "@/lib/inicio";
import { SITUACOES } from "@/lib/financeiro";
import { Parcelas } from "./Parcelas";

export const metadata: Metadata = { title: "Parcelas" };

export default function ParcelasPage({ searchParams }: PageProps<"/financeiro/parcelas">) {
  return (
    <Suspense fallback={<Esqueleto formato="tabela" quantos={6} />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}

async function buscar() {
  try {
    const [parcelas, alunos, templates, escola] = await Promise.all([getParcelas(), getAlunos(), getTemplates(), getEscolaAtual()]);
    const porId = new Map(alunos.map((a) => [a.id, a]));
    const modelo = templates.find((t) => t.tipo === "cobranca")?.texto ?? "";
    return parcelas.flatMap((p) => {
      const aluno = porId.get(p.alunoId);
      if (!aluno) return [];
      const texto = preencher(modelo, {
        nome: primeiroNome(aluno.nome),
        valor: formatarMoeda(p.valor),
        vencimento: formatarData(p.vencimento),
        link: linkDePagamento(p.id),
        escola: escola.nome,
      });
      return [{ ...p, alunoNome: aluno.nome, mensagem: texto, whatsapp: whatsappComTexto(aluno.telefone, texto) }];
    });
  } catch {
    return null;
  }
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/financeiro/parcelas">["searchParams"] }) {
  const { situacao } = await searchParams;
  const linhas = await buscar();
  if (!linhas) return <ErroAoCarregar mensagem="Não foi possível carregar as parcelas." />;
  const inicial = typeof situacao === "string" && situacao in SITUACOES ? situacao : "";
  return <Parcelas key={inicial} parcelas={linhas} situacaoInicial={inicial} />;
}
