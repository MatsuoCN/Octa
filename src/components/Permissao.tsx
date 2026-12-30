/**
 * Peças de permissão que rodam no servidor (BASE-06). Leem o perfil da sessão,
 * então precisam ficar dentro de um <Suspense> (o cookie só existe na requisição).
 */
import type { ReactNode } from "react";
import { Suspense } from "react";
import { Lock } from "lucide-react";
import { MenuNavegacao, MenuNavegacaoCarregando } from "@/components/MenuNavegacao";
import { ITENS_ADMINISTRATIVO } from "@/lib/menuAdministrativo";
import { ACAO_DA_TELA, pode, podeVerTela, type Acao } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";

/* ---------- Menu ---------- */

async function ItensDoPerfil() {
  const perfil = await buscarPerfilAtual();
  // A lista vem de lib/permissoes: valores de um arquivo "use client" não chegam ao servidor como dados.
  const hrefs = Object.keys(ACAO_DA_TELA).filter((href) => podeVerTela(perfil, href));
  const submenu = ITENS_ADMINISTRATIVO.filter((i) => !i.permissao || pode(perfil, i.permissao)).map(({ href, titulo }) => ({
    href,
    rotulo: titulo,
  }));
  return <MenuNavegacao hrefs={hrefs} submenu={submenu} />;
}

/** Menu da sidebar só com o que o perfil pode ver. */
export function MenuDoPerfil() {
  return (
    <Suspense fallback={<MenuNavegacaoCarregando />}>
      <ItensDoPerfil />
    </Suspense>
  );
}

/* ---------- Tela inteira ---------- */

async function Verificar({ acao, children }: { acao: Acao; children: ReactNode }) {
  const perfil = await buscarPerfilAtual();
  return pode(perfil, acao) ? children : <SemAcesso />;
}

/**
 * Protege uma tela: sem permissão, mostra "Você não tem acesso a esta tela" no lugar dela.
 * Vale também para quem abre pelo endereço, já que o item some do menu.
 */
export function ExigePermissao({ acao, children }: { acao: Acao; children: ReactNode }) {
  return (
    <Suspense fallback={<div className="h-32 animate-pulse rounded-xl border border-line bg-surface" aria-busy="true" />}>
      <Verificar acao={acao}>{children}</Verificar>
    </Suspense>
  );
}

export function SemAcesso() {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-xl border border-line bg-surface p-8 text-center">
      <Lock className="mx-auto size-8 text-muted" aria-hidden />
      <h1 className="mt-3 font-display text-xl font-bold">Você não tem acesso a esta tela</h1>
      <p className="mt-1 text-sm text-muted">Se precisar dela, peça ao dono ou ao gestor da escola para mudar o seu perfil.</p>
    </div>
  );
}

/* ---------- Botões e pedaços de tela ---------- */

async function MostrarSePuder({ acao, children }: { acao: Acao; children: ReactNode }) {
  const perfil = await buscarPerfilAtual();
  return pode(perfil, acao) ? children : null;
}

/** Mostra o conteúdo (ex.: um botão) só para quem pode fazer a ação; para os outros, some. */
export function SePuder({ acao, children }: { acao: Acao; children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <MostrarSePuder acao={acao}>{children}</MostrarSePuder>
    </Suspense>
  );
}
