import type { Metadata } from "next";
import { TelaDeAjustes } from "../TelaDeAjustes";
import { Chaves } from "./Chaves";

export const metadata: Metadata = { title: "Notificações" };

export default function NotificacoesPage() {
  return (
    <TelaDeAjustes titulo="Notificações">
      {(ajustes, escolaId) => (
        <>
          <p className="mt-4 max-w-xl rounded-lg bg-gold-soft p-3 text-sm">
            Só visual: o envio de verdade dos lembretes entra depois.
          </p>
          <Chaves key={escolaId} inicial={ajustes.notificacoes} />
        </>
      )}
    </TelaDeAjustes>
  );
}
