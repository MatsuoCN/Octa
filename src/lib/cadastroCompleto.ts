/**
 * Regras do cadastro completo do aluno (ALUNOS-04), em funções puras.
 * Rodam no navegador (erros na hora) e no servidor (a palavra final).
 */
import type { Aluno, AtualizacaoAluno, Genero } from "@/types";
import {
  ehMenorDeIdade,
  erroCpf,
  dataNascimentoValida,
  formatarCpfDigitado,
  formatarTelefoneDigitado,
  soDigitos,
  telefoneValido,
} from "@/lib/cadastroAluno";

export const GENEROS: Genero[] = ["Não declarado", "Feminino", "Masculino", "Outro"];

export const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

/** Campos do formulário, como chegam dos inputs. */
export interface CamposCadastroCompleto {
  nome: string;
  telefone: string;
  dataNascimento: string;
  genero: Genero;
  cpf: string;
  email: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  responsavelNome: string;
  responsavelTelefone: string;
  responsavelParentesco: string;
  emergenciaNome: string;
  emergenciaTelefone: string;
  emergenciaParentesco: string;
  aceiteTermos: boolean;
  aceitePrivacidade: boolean;
}

export type ErrosCadastroCompleto = Partial<Record<keyof CamposCadastroCompleto, string>>;

/* ======================================================================
 * Preencher o formulário com o que o aluno já tem
 * ==================================================================== */

/** CPF guardado só mascarado (ex.: "***.456.789-**") não volta para o campo: não dá para editar. */
export function cpfEstaMascarado(cpf: string | null): boolean {
  return !!cpf && cpf.includes("*");
}

/** "60415000" -> "60415-000" */
export function formatarCepDigitado(valor: string): string {
  const d = soDigitos(valor).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function camposDoAluno(aluno: Aluno): CamposCadastroCompleto {
  const { endereco, responsavel, contatoEmergencia } = aluno;
  const jaAceitou = !!aluno.termosAceitosEm;
  return {
    nome: aluno.nome,
    telefone: aluno.telefone,
    dataNascimento: aluno.dataNascimento,
    genero: aluno.genero,
    cpf: aluno.cpf && !cpfEstaMascarado(aluno.cpf) ? formatarCpfDigitado(aluno.cpf) : "",
    email: aluno.email ?? "",
    cep: endereco ? formatarCepDigitado(endereco.cep) : "",
    logradouro: endereco?.logradouro ?? "",
    numero: endereco?.numero ?? "",
    complemento: endereco?.complemento ?? "",
    bairro: endereco?.bairro ?? "",
    cidade: endereco?.cidade ?? "",
    uf: endereco?.uf ?? "",
    responsavelNome: responsavel?.nome ?? "",
    responsavelTelefone: responsavel?.telefone ?? "",
    responsavelParentesco: responsavel?.parentesco ?? "",
    emergenciaNome: contatoEmergencia?.nome ?? "",
    emergenciaTelefone: contatoEmergencia?.telefone ?? "",
    emergenciaParentesco: contatoEmergencia?.parentesco ?? "",
    aceiteTermos: jaAceitou,
    aceitePrivacidade: jaAceitou,
  };
}

/* ======================================================================
 * Validação
 * ==================================================================== */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function algumPreenchido(...valores: string[]): boolean {
  return valores.some((v) => v.trim() !== "");
}

/** Confere os campos. Objeto vazio = pode salvar. */
export function validarCadastroCompleto(campos: CamposCadastroCompleto, hoje: Date = new Date()): ErrosCadastroCompleto {
  const erros: ErrosCadastroCompleto = {};

  // Dados pessoais
  if (!campos.nome.trim()) erros.nome = "Informe o nome.";
  else if (campos.nome.trim().length < 3) erros.nome = "Nome muito curto.";

  if (!campos.telefone.trim()) erros.telefone = "Informe o WhatsApp.";
  else if (!telefoneValido(campos.telefone)) erros.telefone = "Use DDD + número, ex.: (85) 98812-4471.";

  if (campos.dataNascimento && !dataNascimentoValida(campos.dataNascimento, hoje)) erros.dataNascimento = "Data inválida.";
  if (!GENEROS.includes(campos.genero)) erros.genero = "Escolha uma opção.";

  const problemaCpf = erroCpf(campos.cpf);
  if (problemaCpf) erros.cpf = problemaCpf;

  if (campos.email.trim() && !EMAIL.test(campos.email.trim())) erros.email = "E-mail inválido.";

  // Endereço: opcional, mas se começou, precisa do essencial para ser útil.
  if (algumPreenchido(campos.cep, campos.logradouro, campos.numero, campos.complemento, campos.bairro, campos.cidade, campos.uf)) {
    if (soDigitos(campos.cep).length !== 8) erros.cep = "O CEP tem 8 números.";
    if (!campos.logradouro.trim()) erros.logradouro = "Informe a rua.";
    if (!campos.numero.trim()) erros.numero = "Informe o número (ou S/N).";
    if (!campos.cidade.trim()) erros.cidade = "Informe a cidade.";
    if (!UFS.includes(campos.uf.toUpperCase() as (typeof UFS)[number])) erros.uf = "Escolha o estado.";
  }

  // Menor de idade não salva sem responsável.
  if (ehMenorDeIdade(campos.dataNascimento, hoje)) {
    if (!campos.responsavelNome.trim()) erros.responsavelNome = "Aluno menor de idade precisa de responsável.";
    if (!campos.responsavelTelefone.trim()) erros.responsavelTelefone = "Informe o telefone do responsável.";
    else if (!telefoneValido(campos.responsavelTelefone)) erros.responsavelTelefone = "Use DDD + número.";
  }

  // Contato de emergência: opcional, mas nome e telefone andam juntos.
  if (algumPreenchido(campos.emergenciaNome, campos.emergenciaTelefone, campos.emergenciaParentesco)) {
    if (!campos.emergenciaNome.trim()) erros.emergenciaNome = "Informe o nome do contato.";
    if (!campos.emergenciaTelefone.trim()) erros.emergenciaTelefone = "Informe o telefone do contato.";
    else if (!telefoneValido(campos.emergenciaTelefone)) erros.emergenciaTelefone = "Use DDD + número.";
  }

  // Termos (LGPD): sem os dois aceites, não salva.
  if (!campos.aceiteTermos) erros.aceiteTermos = "É preciso aceitar os termos de uso.";
  if (!campos.aceitePrivacidade) erros.aceitePrivacidade = "É preciso aceitar a política de privacidade.";

  return erros;
}

export function temErrosCadastroCompleto(erros: ErrosCadastroCompleto): boolean {
  return Object.keys(erros).length > 0;
}

/* ======================================================================
 * Montar o que vai para a API
 * ==================================================================== */

/** Data local em AAAA-MM-DD. */
function dataIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Converte os campos já validados em AtualizacaoAluno.
 * CPF vazio: se o aluno tinha só o CPF mascarado, fica como está; se tinha o número e a pessoa apagou, remove.
 */
export function montarAtualizacao(campos: CamposCadastroCompleto, aluno: Aluno, hoje: Date = new Date()): AtualizacaoAluno {
  const menor = ehMenorDeIdade(campos.dataNascimento, hoje);
  const temEndereco = soDigitos(campos.cep).length === 8;
  const temEmergencia = campos.emergenciaNome.trim() !== "";

  let cpf: string | null | undefined;
  if (campos.cpf.trim()) cpf = soDigitos(campos.cpf);
  else cpf = cpfEstaMascarado(aluno.cpf) ? undefined : null;

  return {
    nome: campos.nome.trim().replace(/\s+/g, " "),
    telefone: formatarTelefoneDigitado(campos.telefone),
    dataNascimento: campos.dataNascimento,
    genero: campos.genero,
    cpf,
    email: campos.email.trim() || null,
    endereco: temEndereco
      ? {
          cep: soDigitos(campos.cep),
          logradouro: campos.logradouro.trim(),
          numero: campos.numero.trim(),
          complemento: campos.complemento.trim(),
          bairro: campos.bairro.trim(),
          cidade: campos.cidade.trim(),
          uf: campos.uf.toUpperCase(),
        }
      : null,
    // Maior de idade: o responsável antigo fica guardado (não some sem a pessoa pedir).
    ...(menor
      ? {
          responsavel: {
            nome: campos.responsavelNome.trim(),
            telefone: formatarTelefoneDigitado(campos.responsavelTelefone),
            parentesco: campos.responsavelParentesco.trim() || undefined,
          },
        }
      : {}),
    contatoEmergencia: temEmergencia
      ? {
          nome: campos.emergenciaNome.trim(),
          telefone: formatarTelefoneDigitado(campos.emergenciaTelefone),
          parentesco: campos.emergenciaParentesco.trim(),
        }
      : null,
    // Guarda a data do primeiro aceite; reabrir o cadastro não muda a data.
    termosAceitosEm: aluno.termosAceitosEm ?? dataIso(hoje),
  };
}
