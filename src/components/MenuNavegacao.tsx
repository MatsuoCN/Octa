"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, Suspense, useContext } from "react";
import { CalendarDays, House, LayoutGrid, Settings, Users, Wallet, type LucideIcon } from "lucide-react";

interface ItemMenu {
  href: string;
  rotulo: string;
  icone: LucideIcon;
}

export const MENU_PRINCIPAL: ItemMenu[] = [
  { href: "/", rotulo: "Início", icone: House },
  { href: "/alunos", rotulo: "Alunos", icone: Users },
  { href: "/turmas", rotulo: "Turmas", icone: CalendarDays },
  { href: "/financeiro", rotulo: "Financeiro", icone: Wallet },
  { href: "/administrativo", rotulo: "Administrativo", icone: LayoutGrid },
];

export const MENU_RODAPE: ItemMenu[] = [{ href: "/configuracoes", rotulo: "Configurações", icone: Settings }];

/** Fecha o menu no celular ao tocar num item. Fornecido pela Sidebar. */
export const FecharMenuContext = createContext<() => void>(() => {});

function estaAtivo(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Itens do menu que o perfil pode ver (BASE-06). Quem decide a lista é o servidor (MenuDoPerfil);
 * aqui só se desenha e se marca o item da página atual.
 */
export function MenuNavegacao({ hrefs }: { hrefs: string[] }) {
  return (
    // usePathname() só é conhecido na requisição em rotas com parâmetro (ex.: /alunos/[id]).
    // Com Cache Components, ele precisa ficar dentro de Suspense; o fallback é o mesmo menu sem item ativo.
    <Suspense fallback={<Menus hrefs={hrefs} pathname={null} />}>
      <MenusComRota hrefs={hrefs} />
    </Suspense>
  );
}

function MenusComRota({ hrefs }: { hrefs: string[] }) {
  return <Menus hrefs={hrefs} pathname={usePathname()} />;
}

function Menus({ hrefs, pathname }: { hrefs: string[]; pathname: string | null }) {
  const fechar = useContext(FecharMenuContext);
  const permitidos = new Set(hrefs);
  const principal = MENU_PRINCIPAL.filter((i) => permitidos.has(i.href));
  const rodape = MENU_RODAPE.filter((i) => permitidos.has(i.href));

  const renderItem = ({ href, rotulo, icone: Icone }: ItemMenu) => {
    const ativo = pathname !== null && estaAtivo(pathname, href);
    return (
      <li key={href}>
        <Link
          href={href}
          onClick={fechar}
          aria-current={ativo ? "page" : undefined}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.93rem] transition-colors ${
            ativo
              ? "bg-[#A51F24] font-semibold text-white"
              : "text-side-ink/80 hover:bg-side-hover hover:text-side-ink"
          }`}
        >
          <Icone className="size-[18px] shrink-0" aria-hidden />
          {rotulo}
        </Link>
      </li>
    );
  };

  return (
    <>
      <ul className="flex flex-col gap-0.5">{principal.map(renderItem)}</ul>
      {rodape.length > 0 && (
        <ul className="mt-auto flex flex-col gap-0.5 border-t border-side-line pt-3">{rodape.map(renderItem)}</ul>
      )}
    </>
  );
}

/** Enquanto o perfil carrega: barras no lugar dos itens, para não mostrar por um instante o que vai sumir. */
export function MenuNavegacaoCarregando() {
  return (
    <ul className="flex flex-col gap-0.5" aria-busy="true" aria-label="Carregando menu">
      {Array.from({ length: 3 }, (_, i) => (
        <li key={i} className="px-3 py-2.5">
          <div className="h-4 w-28 animate-pulse rounded bg-side-line" />
        </li>
      ))}
    </ul>
  );
}
