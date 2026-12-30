import { getAlunos, getContratos, getEscolaAtual, getParcelas, getPlanos } from "@/lib/api";
import { formatarData, formatarMoeda } from "@/lib/formatadores";
import { linkDePagamento } from "@/lib/mensagens";

/** Alunos com contrato, prontos para pré-visualizar textos. */
export async function buscarExemplos() {
  const [alunos, contratos, planos, parcelas, escola] = await Promise.all([
    getAlunos(),
    getContratos(),
    getPlanos({ todos: true }),
    getParcelas(),
    getEscolaAtual(),
  ]);
  return alunos.flatMap((a) => {
    const contrato = contratos.find((c) => c.alunoId === a.id && c.status !== "encerrado");
    if (!contrato) return [];
    const plano = planos.find((p) => p.id === contrato.planoId);
    const parcela = parcelas.find((p) => p.alunoId === a.id && p.situacao !== "paga" && p.situacao !== "cancelada");
    return {
      nome: a.nome,
      valores: {
        nome: a.nome,
        cpf: a.cpf ?? "não informado",
        plano: plano?.nome ?? "",
        valor: formatarMoeda(contrato.valorMensal),
        vencimento: parcela ? formatarData(parcela.vencimento) : `dia ${contrato.diaVencimento}`,
        vigencia: plano?.vigencia ?? "",
        escola: escola.nome,
        link: parcela ? linkDePagamento(parcela.id) : "",
      },
    };
  });
}
