import type { Metadata } from "next";
import { TelaDeAjustes } from "../TelaDeAjustes";
import { Conta } from "./Conta";

export const metadata: Metadata = { title: "Conta de pagamento" };

const TAXAS = [
  ["PIX", "0,99% por transação"],
  ["Cartão recorrente", "3,49% por cobrança"],
  ["Maquininha", "2,5% (a taxa da sua maquininha)"],
  ["Dinheiro", "sem taxa"],
];

export default function PagamentoPage() {
  return (
    <TelaDeAjustes titulo="Conta de pagamento">
      {(ajustes, escolaId) => (
        <>
          <p className="mt-4 max-w-xl rounded-lg bg-gold-soft p-3 text-sm">
            Só visual: a conexão de verdade com o meio de pagamento entra depois.
          </p>
          <p className="mt-4 text-sm">
            Situação da conta: <strong className="text-ok">Conectada (exemplo)</strong>
          </p>
          <Conta key={escolaId} inicial={ajustes.conta} />
          <section className="mt-6 max-w-xl rounded-xl border border-line bg-surface p-4">
            <h2 className="font-semibold">Taxas de exemplo</h2>
            <dl className="mt-2 text-sm">
              {TAXAS.map(([forma, taxa]) => (
                <div key={forma} className="flex justify-between gap-4 py-1">
                  <dt>{forma}</dt>
                  <dd className="text-right text-muted">{taxa}</dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}
    </TelaDeAjustes>
  );
}
