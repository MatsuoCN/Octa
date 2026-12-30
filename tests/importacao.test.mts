import assert from "node:assert/strict";
import { test } from "node:test";
import { sugerir } from "../src/lib/importacao/colunas.ts";
import { arrumarNome, lerData, lerValor, parcelasQueEntram, prepararDados } from "../src/lib/importacao/dados.ts";
import { lerCsv, montarArquivo, semAcento } from "../src/lib/importacao/leitura.ts";

test("liga pelo menos 11 das 12 colunas do relatório de clientes", () => {
  const colunas = "Nome;CPF;Celular;E-mail;Data Nascimento;Endereço;Data Cadastro;Situação;Contrato;Início Contrato;Fim Contrato;Observação".split(";");
  assert.ok(colunas.filter((c) => sugerir(c, false, false).campo).length >= 11);
});
test("arruma nomes, datas e valores", () => {
  assert.equal(arrumarNome("  joaquim   de souza "), "Joaquim de Souza");
  assert.equal(arrumarNome("MARIA DE SOUZA"), "Maria de Souza");
  assert.equal(lerData("05/02/2026"), "2026-02-05");
  assert.equal(lerData("31/02/2026"), "");
  assert.equal(lerValor("R$ 1.234,56"), 1234.56);
});
test("junta duplicados, marca erros e liga parcelas ao aluno", () => {
  const clientes = montarArquivo(
    "c.csv",
    lerCsv("Nome;CPF;Celular;Data Cadastro\nANA LIMA;52998224725;987651001;01/01/2026\nAna Lima;529.982.247-25;85987651001;\n;;85987650000;\nPedro;39053344700;;"),
    "nextfit",
  );
  const receber = montarArquivo("r.csv", lerCsv("Cliente;CPF;Vencimento;Valor\nANA LIMA;52998224725;05/10/2026;220,00"), "nextfit");
  const mapa = Object.fromEntries(
    [...clientes.colunas, ...receber.colunas].map((c) => [semAcento(c), sugerir(c, c === "Valor", false).campo]),
  );
  const r = prepararDados([receber, clientes], mapa);
  assert.equal(r.unidos, 1);
  assert.equal(r.alunos.length, 3);
  assert.equal(r.alunos[0].telefone, "(85) 98765-1001");
  assert.equal(r.alunos[0].parcelas.length, 1);
  assert.deepEqual(r.alunos.map((a) => a.erros.length), [0, 1, 1]);
  const corrigido = prepararDados([clientes], mapa, { "c.csv:5": { cpf: "11144477735" } });
  assert.equal(corrigido.alunos[2].erros.length, 0);
});
test("traz só parcelas abertas e o histórico de 12 meses", () => {
  const p = (vencimento: string, pagaEm: string | null) => ({ descricao: "", vencimento, valor: 1, pagaEm });
  const entram = parcelasQueEntram([p("2024-01-10", "2024-01-08"), p("2024-01-10", null), p("2026-09-05", "2026-09-04")], "2026-10-08");
  assert.equal(entram.length, 2);
});
