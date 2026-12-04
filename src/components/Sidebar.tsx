"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Database, LogOut, Menu, Server, X } from "lucide-react";
import type { FonteDados } from "@/lib/api";
import { FecharMenuContext } from "@/components/MenuNavegacao";
import { OctaMark } from "@/components/OctaMark";
import { sair } from "@/app/login/actions";

interface SidebarProps {
  /** Bloco da escola atual, renderizado no servidor. */
  escola: ReactNode;
  /** Itens do menu que o perfil pode ver, renderizados no servidor (BASE-06). */
  menu: ReactNode;
  fonteDados: FonteDados;
}

export function Sidebar({ escola, menu, fonteDados }: SidebarProps) {
  const [aberta, setAberta] = useState(false);
  const fechar = () => setAberta(false);

  return (
    <>
      {/* Barra superior no celular */}
      <header className="casca-lateral sticky top-0 z-30 flex items-center gap-3 bg-side px-4 py-3 text-side-ink md:hidden">
        <button
          type="button"
          onClick={() => setAberta(true)}
          className="-ml-1 rounded-md p-1.5 hover:bg-side-hover"
          aria-label="Abrir menu"
          aria-expanded={aberta}
          aria-controls="sidebar"
        >
          <Menu className="size-5" aria-hidden />
        </button>
        <OctaMark size={26} />
        <span className="font-display text-lg font-bold">Octa</span>
      </header>

      {/* Fundo escuro do menu aberto no celular */}
      {aberta && (
        <div className="casca-lateral fixed inset-0 z-40 bg-black/50 md:hidden" onClick={fechar} aria-hidden="true" />
      )}

      <aside
        id="sidebar"
        aria-label="Menu principal"
        className={`casca-lateral fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col gap-5 overflow-y-auto bg-side px-3 py-5 text-side-ink transition-transform md:sticky md:top-0 md:z-auto md:h-screen md:w-auto md:translate-x-0 ${
          aberta ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <Link href="/" onClick={fechar} className="flex items-center gap-2.5">
            <OctaMark />
            <span className="leading-tight">
              <span className="block font-display text-xl font-bold tracking-tight">Octa</span>
              <span className="block text-xs text-side-muted">Federação Pa-Kua</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={fechar}
            className="rounded-md p-1.5 hover:bg-side-hover md:hidden"
            aria-label="Fechar menu"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        {escola}

        <nav className="flex flex-1 flex-col">
          <FecharMenuContext value={fechar}>{menu}</FecharMenuContext>
        </nav>

        <form action={sair}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[0.93rem] text-side-ink/80 transition-colors hover:bg-side-hover hover:text-side-ink"
          >
            <LogOut className="size-[18px] shrink-0" aria-hidden />
            Sair
          </button>
        </form>

        <div
          className="flex items-center gap-2 px-3 text-xs text-side-muted"
          title="Definido por NEXT_PUBLIC_DATA_SOURCE"
        >
          {fonteDados === "mock" ? (
            <Database className="size-3.5" aria-hidden />
          ) : (
            <Server className="size-3.5" aria-hidden />
          )}
          {fonteDados === "mock" ? "Dados mockados" : "Dados do backend"}
        </div>
      </aside>
    </>
  );
}
