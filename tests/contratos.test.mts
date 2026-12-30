import assert from "node:assert/strict";
import { test } from "node:test";
import { diasAte, proporcional, vencimentos } from "../src/lib/contratos.ts";

test("subida de plano cobra só os dias que faltam", () => {
  assert.equal(proporcional(320, 420, 17), 56.67);
});
test("descida de plano vira crédito", () => {
  assert.equal(proporcional(420, 320, 17), -56.67);
});
test("mesmo valor ou vencimento hoje não cobra nada", () => {
  assert.equal(proporcional(320, 320, 17), 0);
  assert.equal(proporcional(320, 420, 0), 0);
});
test("dias fora do intervalo são limitados a um mês", () => {
  assert.equal(proporcional(320, 420, 45), 100);
  assert.equal(proporcional(320, 420, -3), 0);
});
test("vencimentos começam no próximo dia escolhido e viram o ano", () => {
  assert.deepEqual(vencimentos("2026-10-08", 5, 3), ["2026-11-05", "2026-12-05", "2027-01-05"]);
  assert.deepEqual(vencimentos("2026-10-08", 10, 1), ["2026-10-10"]);
  assert.equal(diasAte("2026-10-08", "2026-10-25"), 17);
});
test("plano anual usa a mesma conta, sobre o valor mensal", () => {
  assert.equal(proporcional(198, 288, 10), 30);
  assert.equal(vencimentos("2026-10-08", 10, 12).length, 12);
});
