"use client";

import { useEffect, useState, useTransition } from "react";
import { Copy } from "lucide-react";
import { BOTAO } from "@/components/ui/Botao";
import { Bloco } from "@/components/ui/Esqueleto";
import { formatarMoeda } from "@/lib/formatadores";
import { simularPagamentoPix } from "../../actions";

/** QR de enfeite: desenha quadrados a partir do código. O de verdade vem do gateway (FUT-04). */
function QrDeExemplo({ codigo }: { codigo: string }) {
  const n = 25;
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="size-48 rounded-lg bg-white p-2 text-black" role="img" aria-label="QR Code de exemplo">
      {Array.from({ length: n * n }, (_, i) =>
        (codigo.charCodeAt(i % codigo.length) * (i + 7)) % 5 < 2 ? <rect key={i} x={i % n} y={Math.floor(i / n)} width="1" height="1" fill="currentColor" /> : null,
      )}
    </svg>
  );
}

export function Pix({ parcelaId, valor, pago }: { parcelaId: string; valor: number; pago: boolean }) {
  const codigo = `00020126-OCTA-EXEMPLO-${parcelaId}-${valor.toFixed(2)}`;
  const [gerando, setGerando] = useState(true);
  const [resta, setResta] = useState(15 * 60);
  const [copiado, setCopiado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  useEffect(() => {
    const espera = setTimeout(() => setGerando(false), 900);
    const relogio = setInterval(() => setResta((s) => Math.max(0, s - 1)), 1000);
    return () => {
      clearTimeout(espera);
      clearInterval(relogio);
    };
  }, []);

  if (pago) return <p className="rounded-xl bg-ok-soft p-4 font-semibold text-ok">Pagamento confirmado. Parcela paga.</p>;

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-line bg-surface p-6 text-center">
      <p className="font-display text-3xl font-bold">{formatarMoeda(valor)}</p>
      {gerando ? <Bloco className="size-48 rounded-lg" /> : <QrDeExemplo codigo={codigo} />}
      <code className="w-full break-all rounded-lg bg-surface-2 p-3 text-xs">{codigo}</code>
      <button
        type="button"
        className={BOTAO.secundario}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(codigo);
            setCopiado(true);
          } catch {
            setErro("Não foi possível copiar. Selecione o código.");
          }
        }}
      >
        <Copy className="size-4" aria-hidden />
        {copiado ? "Copiado!" : "Copiar"}
      </button>
      <p className="text-sm text-muted">
        {resta > 0 ? `Aguardando pagamento · vale por ${Math.floor(resta / 60)}:${String(resta % 60).padStart(2, "0")}` : "Código vencido. Abra a tela de novo."}
      </p>
      <button
        type="button"
        disabled={salvando || resta === 0}
        className={BOTAO.primario}
        onClick={() =>
          iniciar(async () => {
            const r = await simularPagamentoPix(parcelaId, valor);
            if (!r.ok) setErro(r.mensagem);
          })
        }
      >
        Simular pagamento
      </button>
      {erro && (
        <p role="alert" className="text-sm text-accent">
          {erro}
        </p>
      )}
    </div>
  );
}
