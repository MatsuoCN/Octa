"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { BOTAO } from "@/components/ui/Botao";
import { CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { Janela } from "@/components/ui/Janela";
import { CADASTROS, type CampoCadastro, type ItemCadastro } from "@/lib/cadastros";
import { alternar, remover, salvar } from "./actions";

export type Opcoes = Record<string, { valor: string; rotulo: string }[]>;

interface Props {
  nome: string;
  itens: ItemCadastro[];
  opcoes?: Opcoes;
  podeMudar: boolean;
}

/** Lista com busca, "Novo", painel do formulário e "Desativar": o mesmo para todo cadastro. */
export function TelaCadastro({ nome, itens, opcoes = {}, podeMudar }: Props) {
  const cadastro = CADASTROS[nome];
  const [busca, setBusca] = useState("");
  const [editando, setEditando] = useState<Record<string, unknown> | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();
  const lista = itens.filter((i) => cadastro.nomeDo(i).toLowerCase().includes(busca.trim().toLowerCase()));

  function abrir(item: Record<string, unknown>) {
    setErro(null);
    setEditando(item);
  }

  function enviar() {
    iniciar(async () => {
      const r = await salvar(nome, editando!);
      if (r.ok) setEditando(null);
      else setErro(r.mensagem);
    });
  }

  return (
    <div className="mt-4 flex flex-col gap-4">
      {cadastro.aviso && <p className="rounded-lg bg-gold-soft p-3 text-sm text-gold">{cadastro.aviso}</p>}
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <CampoTexto id="busca" rotulo="Buscar" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        {podeMudar && (
          <button type="button" className={BOTAO.primario} onClick={() => abrir({})}>
            <Plus className="size-4" aria-hidden />
            Novo
          </button>
        )}
      </div>
      {lista.length === 0 ? (
        <p className="text-muted">Nada por aqui.</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {lista.map((item) => (
            <li key={item.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 ${item.ativo === false ? "opacity-60" : ""}`}>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {cadastro.nomeDo(item)}
                  {item.ativo === false && <span className="ml-2 text-xs font-normal text-muted">Desativado</span>}
                </p>
                <p className="text-sm text-muted">{cadastro.resumo(item)}</p>
              </div>
              {podeMudar && (
                <>
                  <button type="button" className={BOTAO.secundario} onClick={() => abrir(item)}>
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={salvando}
                    className={BOTAO.secundario}
                    onClick={() =>
                      iniciar(async () => {
                        const r = await alternar(nome, item.id);
                        setErro(r.ok ? null : r.mensagem);
                      })
                    }
                  >
                    {item.ativo === false ? "Ativar" : "Desativar"}
                  </button>
                  {cadastro.removivel && (
                    <button
                      type="button"
                      disabled={salvando}
                      className={BOTAO.secundario}
                      onClick={() => {
                        if (!window.confirm(`Remover "${cadastro.nomeDo(item)}"?`)) return;
                        iniciar(async () => {
                          const r = await remover(item.id);
                          setErro(r.ok ? null : r.mensagem);
                        });
                      }}
                    >
                      Remover
                    </button>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {erro && !editando && <p role="alert" className="text-sm text-accent">{erro}</p>}

      <Janela aberta={editando !== null} onFechar={() => setEditando(null)} titulo={`${editando?.id ? "Editar" : "Novo"}: ${cadastro.singular}`}>
        {editando && (
          <form
            noValidate
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              enviar();
            }}
          >
            {cadastro.campos.map((c) => (
              <CampoDoCadastro
                key={c.nome}
                campo={c}
                opcoes={opcoes[c.nome] ?? c.opcoes ?? []}
                valor={editando[c.nome]}
                onMudar={(v) => setEditando((atual) => ({ ...atual, [c.nome]: v }))}
              />
            ))}
            {erro && <p role="alert" className="text-sm text-accent">{erro}</p>}
            <button type="submit" disabled={salvando} className={BOTAO.primario}>
              {salvando ? "Salvando…" : "Salvar"}
            </button>
          </form>
        )}
      </Janela>
    </div>
  );
}

interface CampoProps {
  campo: CampoCadastro;
  opcoes: { valor: string; rotulo: string }[];
  valor: unknown;
  onMudar: (valor: string | number | string[] | null) => void;
}

function CampoDoCadastro({ campo, opcoes, valor, onMudar }: CampoProps) {
  const texto = valor === null || valor === undefined ? "" : String(valor);
  if (campo.tipo === "selecao") {
    return <CampoSelecao id={campo.nome} rotulo={campo.rotulo} vazio="Escolha" opcoes={opcoes} value={texto} onChange={(e) => onMudar(e.target.value)} />;
  }
  if (campo.tipo === "varios") {
    const marcados = Array.isArray(valor) ? (valor as string[]) : [];
    return (
      <fieldset>
        <legend className="text-sm font-semibold">{campo.rotulo}</legend>
        {opcoes.map((o) => (
          <label key={o.valor} className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-5 accent-[var(--accent)]"
              checked={marcados.includes(o.valor)}
              onChange={(e) => onMudar(e.target.checked ? [...marcados, o.valor] : marcados.filter((x) => x !== o.valor))}
            />
            {o.rotulo}
          </label>
        ))}
      </fieldset>
    );
  }
  if (campo.tipo === "area") {
    return (
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        {campo.rotulo}
        <textarea rows={6} value={texto} onChange={(e) => onMudar(e.target.value)} className="rounded-lg border border-line bg-surface p-3 text-base font-normal" />
      </label>
    );
  }
  return (
    <CampoTexto
      id={campo.nome}
      rotulo={campo.rotulo}
      opcional={campo.opcional}
      type={{ numero: "number", data: "date", email: "email", texto: "text" }[campo.tipo]}
      value={texto}
      onChange={(e) => onMudar(campo.tipo === "numero" ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value)}
    />
  );
}
