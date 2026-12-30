"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

interface Aba {
  href: string;
  rotulo: string;
}

/** Abas que são rotas: a aba aberta fica no endereço. No celular, rolam para o lado. */
export function Abas({ abas }: { abas: Aba[] }) {
  return (
    <Suspense fallback={<Lista abas={abas} atual="" />}>
      <ComRota abas={abas} />
    </Suspense>
  );
}

function ComRota({ abas }: { abas: Aba[] }) {
  return <Lista abas={abas} atual={usePathname()} />;
}

function Lista({ abas, atual }: { abas: Aba[]; atual: string }) {
  return (
    <nav className="mt-4 flex gap-1 overflow-x-auto border-b border-line">
      {abas.map((a) => (
        <Link
          key={a.href}
          href={a.href}
          aria-current={atual === a.href ? "page" : undefined}
          className={`inline-flex min-h-11 shrink-0 items-center border-b-2 px-4 text-sm font-semibold ${
            atual === a.href ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {a.rotulo}
        </Link>
      ))}
    </nav>
  );
}
