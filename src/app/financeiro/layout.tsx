import type { ReactNode } from "react";
import { ExigePermissao } from "@/components/Permissao";

/** Só abre para quem pode ver o Financeiro (BASE-06), inclusive quem chega pelo endereço. */
export default function Layout({ children }: { children: ReactNode }) {
  return <ExigePermissao acao="ver_financeiro">{children}</ExigePermissao>;
}
