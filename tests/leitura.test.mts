import assert from "node:assert/strict";
import { test } from "node:test";
import { decodificar, detectarSeparador, lerCsv, reconhecer } from "../src/lib/importacao/leitura.ts";

test("lê CSV em Latin-1 com ponto e vírgula e acentos", () => {
  const bytes = Uint8Array.from("Nome;Endereço\nJoão;Rua é", (c) => c.charCodeAt(0));
  const texto = decodificar(bytes);
  assert.equal(detectarSeparador(texto), ";");
  assert.deepEqual(lerCsv(texto), [["Nome", "Endereço"], ["João", "Rua é"]]);
});
test("respeita aspas, vírgula como separador e UTF-8", () => {
  const texto = decodificar(new TextEncoder().encode('\uFEFFnome,obs\r\n"Ana","a, ""b"""\r\n'));
  assert.deepEqual(lerCsv(texto), [["nome", "obs"], ["Ana", 'a, "b"']]);
});
test("reconhece os três relatórios e recusa o resto", () => {
  assert.equal(reconhecer(["Nome", "CPF", "Data Cadastro", "Contrato"]), "clientes");
  assert.equal(reconhecer(["Cliente", "Contrato", "Valor"]), "contratos");
  assert.equal(reconhecer(["Cliente", "Vencimento", "Valor"]), "receber");
  assert.equal(reconhecer(["Produto", "Estoque"]), null);
});
