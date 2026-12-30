import assert from "node:assert/strict";
import { test } from "node:test";
import { camposErrados, montarPrevia } from "../src/lib/modeloContrato.ts";

test("troca os campos conhecidos e destaca o errado", () => {
  assert.deepEqual(montarPrevia("Olá {nome}, {valr}", { nome: "Ana" }), [
    { texto: "Olá " },
    { texto: "Ana" },
    { texto: ", " },
    { texto: "{valr}", errado: true },
  ]);
});
test("lista os campos escritos errado", () => {
  assert.deepEqual(camposErrados("{nome} {Valor} {x y}", ["nome", "valor"]), ["{Valor}", "{x y}"]);
});
