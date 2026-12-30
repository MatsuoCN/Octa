"use client";

import { useState, useTransition } from "react";
import { Banknote } from "lucide-react";
import { lancar } from "@/app/financeiro/actions";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { Janela } from "@/components/ui/Janela";
import { FORMAS } from "@/lib/financeiro";
import type { FormaPagamento } from "@/types";

export interface ParcelaEmAberto {
  id: string;
  rotulo: string;
  valor: number;
}

interface Props {
  parcelas: ParcelaEmAberto[];
  formas: FormaPagamento[];
  /** Já abre com esta parcela escolhida. */
  parcelaId?: string;
  compacto?: boolean;
}

export function LancarPagamento({ parcelas, formas, parcelaId, compacto = false }: Props) {
  const inicial = parcelas.find((p) => p.id === parcelaId);
  const [aberta, setAberta] = useState(false);
  const [escolha, setEscolha] = useState("");
  const [descricao, setDescricao] = useState("");
  const [forma, setForma] = useState("");
  const [valor, setValor] = useState("");
  const [pagoEm, setPagoEm] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();
  const avulsa = escolha === "avulsa";

  function abrir() {
    setEscolha(inicial?.id ?? "");
    setValor(inicial ? String(inicial.valor) : "");
    setDescricao("");
    setForma("");
    setPagoEm("");
    setErro(null);
    setAberta(true);
  }

  function salvar() {
    if (!escolha || !forma || !(Number(valor) > 0)) return setErro("Escolha a parcela, a forma e o valor.");
    iniciar(async () => {
      const r = await lancar({
        parcelaId: avulsa ? null : escolha,
        descricao,
        formaPagamento: forma as FormaPagamento,
        valor: Number(valor),
        pagoEm: pagoEm || undefined,
      });
      if (!r.ok) return setErro(r.mensagem);
      setAberta(false);
    });
  }

  return (
    <>
      <button type="button" className={compacto ? BOTAO.secundario : BOTAO.primario} onClick={abrir}>
        <Banknote className="size-4" aria-hidden />
        Lançar pagamento
      </button>
      <Janela aberta={aberta} onFechar={() => setAberta(false)} titulo="Lançar pagamento">
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            salvar();
          }}
        >
          <CampoSelecao
            id="parcela"
            rotulo="Parcela"
            vazio="Escolha"
            value={escolha}
            onChange={(e) => {
              setEscolha(e.target.value);
              const p = parcelas.find((x) => x.id === e.target.value);
              if (p) setValor(String(p.valor));
            }}
            opcoes={[{ valor: "avulsa", rotulo: "Venda avulsa" }, ...parcelas.map((p) => ({ valor: p.id, rotulo: p.rotulo }))]}
          />
          {avulsa && <CampoTexto id="descricao" rotulo="O que foi vendido" value={descricao} onChange={(e) => setDescricao(e.target.value)} />}
          <CampoSelecao id="forma" rotulo="Forma de pagamento" vazio="Escolha" value={forma} onChange={(e) => setForma(e.target.value)} opcoes={formas.map((f) => ({ valor: f, rotulo: FORMAS[f] }))} />
          <CampoTexto id="valor" rotulo="Valor (R$)" type="number" min="0" step="0.01" value={valor} onChange={(e) => setValor(e.target.value)} />
          <CampoTexto id="pago-em" rotulo="Data do pagamento (vazio = hoje)" type="date" value={pagoEm} onChange={(e) => setPagoEm(e.target.value)} />
          <p className="text-sm text-muted">Entra no caixa de hoje.</p>
          {erro && (
            <p role="alert" className="text-sm text-accent">
              {erro}
            </p>
          )}
          <button type="submit" disabled={salvando} className={BOTAO.primario}>
            {salvando ? "Salvando…" : "Lançar"}
          </button>
        </form>
      </Janela>
    </>
  );
}
