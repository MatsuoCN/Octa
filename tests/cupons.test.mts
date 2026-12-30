import assert from "node:assert/strict";
import { test } from "node:test";
import { aplicarCupom, type Cupom } from "../src/lib/cupons.ts";

const cupom: Cupom = { id: "c", codigo: "X", tipo: "percentual", valor: 10, validade: "2026-12-31", limite: 2, usos: 0, planoIds: [], ativo: true };

test("aplica percentual e valor fixo, sem ficar negativo", () => {
  assert.deepEqual(aplicarCupom(cupom, "p", 220, "2026-10-08"), { ok: true, valor: 198 });
  assert.deepEqual(aplicarCupom({ ...cupom, tipo: "fixo", valor: 500 }, "p", 220, "2026-10-08"), { ok: true, valor: 0 });
});
test("recusa vencido, esgotado, de outro plano e inexistente", () => {
  const msg = (c: Cupom | undefined) => {
    const r = aplicarCupom(c, "p", 220, "2026-10-08");
    return r.ok ? "" : r.mensagem;
  };
  assert.match(msg({ ...cupom, validade: "2026-10-07" }), /venceu/);
  assert.match(msg({ ...cupom, usos: 2 }), /limite/);
  assert.match(msg({ ...cupom, planoIds: ["outro"] }), /não vale/);
  assert.match(msg(undefined), /não encontrado/);
});
