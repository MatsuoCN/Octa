import { Suspense, type ReactNode } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ExigePermissao } from "@/components/Permissao";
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
  const data = await getDataDeReferencia().catch(() => null);
  return <PageHeader titulo={data ? `Financeiro · ${formatarMesAno(data)}` : "Financeiro"} />;
}
