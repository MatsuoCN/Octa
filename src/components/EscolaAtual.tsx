import { SeletorEscola } from "@/components/SeletorEscola";
import { getEscolaAtual, getEscolas, getUsuarioAtual } from "@/lib/api";
import { rotuloDoPerfil } from "@/lib/login";
import { buscarUsuarioExibido } from "@/lib/usuarioAtual";

/** Escola e usuário logados, exibidos no topo da sidebar. */
export async function EscolaAtual() {
  const dados = await Promise.all([getEscolaAtual(), buscarUsuarioExibido(), getUsuarioAtual(), getEscolas()]).catch(() => null);

  if (!dados) {
    return (
      <div className="rounded-lg border border-side-line px-3 py-2 text-xs text-side-muted">
        Não foi possível carregar a escola. Verifique o backend ou use os dados mockados.
      </div>
    );
  }

  const [escola, usuario, cadastro, todas] = dados;
  const perfil = rotuloDoPerfil(usuario.perfil);
  const minhas = todas.filter((e) => cadastro.escolaIds?.includes(e.id));
  if (minhas.length > 1) {
    return (
      <div title={`${usuario.nome} · ${perfil}`}>
        <SeletorEscola atual={escola.id} escolas={minhas.map(({ id, nome }) => ({ id, nome }))} />
        <p className="mt-1 px-1 text-xs text-side-muted">
          {perfil} · {usuario.nome.split(" ")[0]}
        </p>
      </div>
    );
  }
  return (
    <div
      className="rounded-lg border border-side-line bg-side-hover px-3 py-2"
      title={`${usuario.nome} · ${perfil} · ${escola.cidade}/${escola.uf}`}
    >
      <span className="block truncate text-sm font-semibold text-side-ink">{escola.nome}</span>
      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-side-muted">
        <span className="rounded bg-side-line px-1.5 py-px font-semibold text-side-ink">{perfil}</span>
        <span className="truncate">{usuario.nome.split(" ")[0]}</span>
      </span>
    </div>
  );
}

export function EscolaAtualCarregando() {
  return (
    <div className="rounded-lg border border-side-line bg-side-hover px-3 py-2" aria-busy="true">
      <div className="h-3.5 w-28 animate-pulse rounded bg-side-line" />
      <div className="mt-1.5 h-2.5 w-20 animate-pulse rounded bg-side-line" />
    </div>
  );
}
