import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function VoltarAoAdministrativo() {
  return (
    <Link href="/administrativo" className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-ink">
      <ArrowLeft className="size-4" aria-hidden />
      Administrativo
    </Link>
  );
}
