"use server";

/** Ações públicas do convite: sem login, por isso só criam cadastro e nunca devolvem dados de ninguém. */
import { buscarAlunoNaFederacao, criarAluno } from "@/lib/api";
import { montarNovoAluno, temErros, validarCadastro, type CamposCadastro, type ErrosCadastro } from "@/lib/cadastroAluno";

export async function enviarConvite(
  escolaId: string,
  campos: CamposCadastro,
): Promise<{ ok: true } | { ok: false; erros?: ErrosCadastro; mensagem?: string }> {
  const erros = validarCadastro(campos);
  if (temErros(erros)) return { ok: false, erros };
  try {
    // Quem já existe não é recriado; a resposta é a mesma para não revelar quem é aluno.
    const existente = await buscarAlunoNaFederacao({ telefone: campos.telefone, cpf: campos.cpf });
    if (!existente) await criarAluno({ ...montarNovoAluno(campos), convite: { escolaId } });
    return { ok: true };
  } catch {
    return { ok: false, mensagem: "Não foi possível enviar agora. Tente de novo." };
  }
}
