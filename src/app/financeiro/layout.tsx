import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { BOTAO } from "@/components/ui/Botao";
import { PageHeader } from "@/components/PageHeader";
import { ExigePermissao } from "@/components/Permissao";
import { LancarPagamento } from "@/components/LancarPagamento";
import { pode } from "@/lib/permissoes";
import { buscarPerfilAtual } from "@/lib/usuarioAtual";
import { buscarFormasAceitas, buscarParcelasEmAberto } from "./pagamentos";
import { Abas } from "@/components/ui/Abas";
import { getDataDeReferencia } from "@/lib/api";
import { formatarMesAno } from "@/lib/formatadores";

const ABAS = [
  { href: "/financeiro", rotulo: "Visão geral" },
  { href: "/financeiro/parcelas", rotulo: "Parcelas" },
  { href: "/financeiro/caixa", rotulo: "Fechamento de caixa" },
  { href: "/financeiro/aulas", rotulo: "Aulas por instrutor" },
];

/** Só abre para quem pode ver o Financeiro (BASE-06), inclusive quem chega pelo endereço. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ExigePermissao acao="ver_financeiro">
      <Suspense fallback={<PageHeader titulo="Financeiro" />}>
        <Cabecalho />
      </Suspense>
      <Abas abas={ABAS} />
      {children}
    </ExigePermissao>
  );
}

async function Cabecalho() {
  const dados = await Promise.all([getDataDeReferencia(), buscarParcelasEmAberto(), buscarFormasAceitas(), buscarPerfilAtual()]).catch(
    () => null,
  );
  if (!dados) return <PageHeader titulo="Financeiro" />;
  const [data, parcelas, formas, perfil] = dados;
  return (
    <PageHeader
      titulo={`Financeiro · ${formatarMesAno(data)}`}
      acoes={
        <>
          <Link href="/financeiro/parcelas" className={BOTAO.secundario}>
            <Download className="size-4" aria-hidden />
            Exportar
          </Link>
          {pode(perfil, "lancar_pagamento") && <LancarPagamento parcelas={parcelas} formas={formas} />}
        </>
      }
    />
  );
}
