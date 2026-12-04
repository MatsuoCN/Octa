"use client";

import { useState, useTransition, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2, TriangleAlert } from "lucide-react";
import { Janela } from "@/components/ui/Janela";
import { pluralizar } from "@/lib/formatadores";
import { moverNivel, validarNiveis } from "@/lib/modalidades";
import type { NivelGraduacao } from "@/types";
import { alternarModalidade, salvarNiveis } from "./actions";

export interface LinhaModalidade {
  id: string;
  nome: string;
  cor: string;
  ativa: boolean;
  alunos: number;
  niveis: NivelGraduacao[];
}

export function ListaModalidades({ linhas, podeEditar }: { linhas: LinhaModalidade[]; podeEditar: boolean }) {
  const ativas = linhas.filter((l) => l.ativa).length;

  return (
    <section className="mt-6">
      <p className="text-sm text-muted">
        {pluralizar(ativas, "modalidade ativa", "modalidades ativas")} de {linhas.length}
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {linhas.map((linha) => (
          <li key={linha.id}>
            <CartaoModalidade linha={linha} podeEditar={podeEditar} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ======================================================================
 * Uma modalidade: cor, nome, ativa/desativada e níveis
 * ==================================================================== */

function CartaoModalidade({ linha, podeEditar }: { linha: LinhaModalidade; podeEditar: boolean }) {
  const [niveisAbertos, setNiveisAbertos] = useState(false);
  const [confirmandoDesativar, setConfirmandoDesativar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  function alternar(ativa: boolean) {
    setErro(null);
    iniciar(async () => {
      const r = await alternarModalidade(linha.id, ativa);
      if (!r.ok) setErro(r.mensagem);
      setConfirmandoDesativar(false);
    });
  }

  return (
    <article className={`rounded-xl border border-line bg-surface ${linha.ativa ? "" : "opacity-75"}`}>
      <div className="flex flex-wrap items-center gap-3 p-4">
        <span className="size-4 shrink-0 rounded-full" style={{ backgroundColor: linha.cor }} aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{linha.nome}</h2>
          <p className="text-sm text-muted">
            {linha.ativa ? "Ativa" : "Desativada"} · {pluralizar(linha.alunos, "aluno", "alunos")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNiveisAbertos((v) => !v)}
          aria-expanded={niveisAbertos}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-ink"
        >
          {pluralizar(linha.niveis.length, "nível", "níveis")}
          <ChevronDown className={`size-4 transition-transform ${niveisAbertos ? "rotate-180" : ""}`} aria-hidden />
        </button>

        {podeEditar && (
          <Chave
            rotulo={`${linha.nome} ativa na escola`}
            ligada={linha.ativa}
            ocupada={salvando}
            onMudar={(ligar) => (ligar ? alternar(true) : setConfirmandoDesativar(true))}
          />
        )}
      </div>

      {erro && (
        <p role="alert" className="px-4 pb-3 text-sm text-accent">
          {erro}
        </p>
      )}

      {niveisAbertos && (
        <div className="border-t border-line p-4">
          {podeEditar ? (
            <EditorNiveis modalidadeId={linha.id} inicial={linha.niveis} temAlunos={linha.alunos > 0} />
          ) : (
            <ListaNiveis niveis={linha.niveis} />
          )}
        </div>
      )}

      <Janela aberta={confirmandoDesativar} onFechar={() => setConfirmandoDesativar(false)} titulo={`Desativar ${linha.nome}?`}>
        <p className="text-sm text-muted">
          As turmas de {linha.nome} somem da grade e do Início, e a modalidade some dos filtros e da matrícula.
          {linha.alunos > 0 && ` Os ${pluralizar(linha.alunos, "aluno", "alunos")} continuam com o histórico de graduações.`} Dá
          para ativar de novo quando quiser.
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setConfirmandoDesativar(false)}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => alternar(false)}
            disabled={salvando}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:brightness-110 disabled:opacity-60"
          >
            {salvando ? "Desativando…" : "Desativar"}
          </button>
        </div>
      </Janela>
    </article>
  );
}

/** Chave liga/desliga, com texto além da cor. */
function Chave({ rotulo, ligada, ocupada, onMudar }: { rotulo: string; ligada: boolean; ocupada: boolean; onMudar: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligada}
      aria-label={rotulo}
      disabled={ocupada}
      onClick={() => onMudar(!ligada)}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold disabled:opacity-60"
    >
      <span className={`relative h-6 w-11 rounded-full transition-colors ${ligada ? "bg-ok" : "bg-line"}`}>
        <span
          className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform ${ligada ? "translate-x-5" : ""}`}
        />
      </span>
      <span className="w-20 text-left">{ligada ? "Ativa" : "Desativada"}</span>
    </button>
  );
}

/* ======================================================================
 * Níveis
 * ==================================================================== */

function ListaNiveis({ niveis }: { niveis: NivelGraduacao[] }) {
  return (
    <ol className="flex flex-col gap-1 text-sm">
      {niveis.map((n) => (
        <li key={n.ordem} className="flex gap-3">
          <span className="w-6 text-right text-muted tabular-nums">{n.ordem}.</span>
          {n.nome}
        </li>
      ))}
    </ol>
  );
}

/** Nível em edição: `origem` é a ordem que ele tinha ao abrir (null = nível novo). */
type NivelEditado = NivelGraduacao & { origem: number | null };

function EditorNiveis({ modalidadeId, inicial, temAlunos }: { modalidadeId: string; inicial: NivelGraduacao[]; temAlunos: boolean }) {
  const comOrigem = (lista: NivelGraduacao[]): NivelEditado[] => lista.map((n) => ({ ...n, origem: n.ordem }));
  const [niveis, setNiveis] = useState<NivelEditado[]>(() => comOrigem(inicial));
  const [mostrarErros, setMostrarErros] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [salvando, iniciar] = useTransition();

  const { porNivel, geral } = validarNiveis(niveis);
  const mudou = JSON.stringify(niveis.map(({ ordem, nome }) => ({ ordem, nome }))) !== JSON.stringify(inicial);
  // Subir, descer ou remover muda a posição de um nível que já existia: o aviso aparece.
  const posicaoMudou =
    niveis.some((n, i) => n.origem !== null && n.origem !== i + 1) ||
    niveis.filter((n) => n.origem !== null).length < inicial.length;

  /** Renumera mantendo a origem de cada nível. */
  const renumerarEditados = (lista: NivelEditado[]): NivelEditado[] => lista.map((n, i) => ({ ...n, ordem: i + 1 }));

  function atualizar(novos: NivelEditado[]) {
    setNiveis(novos);
    setMensagem(null);
  }

  function salvar() {
    setMostrarErros(true);
    if (geral || Object.keys(porNivel).length > 0) return;
    iniciar(async () => {
      const r = await salvarNiveis(modalidadeId, niveis.map(({ ordem, nome }) => ({ ordem, nome })));
      setMensagem(r.ok ? { tipo: "ok", texto: "Níveis salvos." } : { tipo: "erro", texto: r.mensagem });
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col gap-2">
        {niveis.map((nivel, i) => (
          <li key={i} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="w-6 shrink-0 text-right text-sm text-muted tabular-nums">{nivel.ordem}.</span>
              <input
                aria-label={`Nome do nível ${nivel.ordem}`}
                value={nivel.nome}
                onChange={(e) => atualizar(niveis.map((n, j) => (j === i ? { ...n, nome: e.target.value } : n)))}
                aria-invalid={mostrarErros && porNivel[i] ? true : undefined}
                className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-sm aria-invalid:border-accent"
              />
              <BotaoIcone rotulo="Subir" onClick={() => atualizar(moverNivel(niveis, i, i - 1))} desativado={i === 0}>
                <ArrowUp className="size-4" aria-hidden />
              </BotaoIcone>
              <BotaoIcone rotulo="Descer" onClick={() => atualizar(moverNivel(niveis, i, i + 1))} desativado={i === niveis.length - 1}>
                <ArrowDown className="size-4" aria-hidden />
              </BotaoIcone>
              <BotaoIcone rotulo="Remover" onClick={() => atualizar(renumerarEditados(niveis.filter((_, j) => j !== i)))} desativado={niveis.length === 1}>
                <Trash2 className="size-4" aria-hidden />
              </BotaoIcone>
            </div>
            {mostrarErros && porNivel[i] && <p className="pl-8 text-sm text-accent">{porNivel[i]}</p>}
          </li>
        ))}
      </ol>

      {mostrarErros && geral && <p className="text-sm text-accent">{geral}</p>}

      {temAlunos && posicaoMudou && (
        <p className="flex gap-2 rounded-lg bg-gold-soft p-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
          O nível dos alunos é guardado pela posição. Mudar a ordem ou remover um nível muda o nome que aparece para quem já foi graduado.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => atualizar(renumerarEditados([...niveis, { ordem: 0, nome: "", origem: null }]))}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2"
        >
          <Plus className="size-4" aria-hidden />
          Adicionar nível
        </button>
        <div className="ml-auto flex items-center gap-3">
          {mensagem && (
            <span role="status" className={`text-sm ${mensagem.tipo === "ok" ? "text-ok" : "text-accent"}`}>
              {mensagem.texto}
            </span>
          )}
          {mudou && (
            <button
              type="button"
              onClick={() => atualizar(comOrigem(inicial))}
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-muted hover:text-ink"
            >
              Desfazer
            </button>
          )}
          <button
            type="button"
            onClick={salvar}
            disabled={!mudou || salvando}
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:brightness-110 disabled:opacity-50"
          >
            {salvando ? "Salvando…" : "Salvar níveis"}
          </button>
        </div>
      </div>
    </div>
  );
}

function BotaoIcone({ rotulo, onClick, desativado, children }: { rotulo: string; onClick: () => void; desativado: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desativado}
      aria-label={rotulo}
      title={rotulo}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-30"
    >
      {children}
    </button>
  );
}
