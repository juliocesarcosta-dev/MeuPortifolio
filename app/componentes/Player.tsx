"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ALBUNS, type Album, type SecaoId } from "../dados/albuns";
import { formacaoNara, pesquisasNara, projetosNara, projetosPessoais } from "../dados/projetos";
import Capa from "./Capa";
import Vinil from "./Vinil";
import Mascote from "./Mascote";
import { Contato, Equipamento, Nara, Projetos, Sobre } from "./secoes";
import Wrapped from "./Wrapped";

const CONTEUDO: Record<SecaoId, (p: { album: Album }) => React.ReactNode> = {
  sobre: Sobre,
  projetos: Projetos,
  nara: Nara,
  equipamento: Equipamento,
  wrapped: Wrapped,
  contato: Contato,
};

/** Quantas "faixas" cada álbum tem, para a ficha técnica do encarte. */
const FAIXAS: Record<SecaoId, number> = {
  sobre: 3,
  projetos: projetosPessoais.length,
  nara: projetosNara.length + pesquisasNara.length + formacaoNara.length,
  equipamento: 6,
  wrapped: 5,
  contato: 1,
};

const atraso = (n: number) => ({ "--atraso": n }) as CSSProperties;

/** Cor de destaque legível sobre o papel (o cinza do Crazy World some no creme). */
export const corDestaque = (a: Album) => (a.cor === "#a9abaf" ? "#6b6e73" : a.cor);

/**
 * Página de um álbum, no mesmo caderno da estante:
 * encarte com capa e disco, ficha técnica, conteúdo e o próximo disco no fim.
 */
export default function Player({
  album,
  saindo,
  fechar,
  trocar,
  abrirTerminal,
}: {
  album: Album;
  saindo: boolean;
  fechar: () => void;
  trocar: (a: Album) => void;
  abrirTerminal: () => void;
}) {
  const rolagem = useRef<HTMLDivElement>(null);
  const indice = ALBUNS.findIndex((a) => a.id === album.id);
  const anterior = ALBUNS[(indice - 1 + ALBUNS.length) % ALBUNS.length];
  const proximo = ALBUNS[(indice + 1) % ALBUNS.length];
  const Conteudo = CONTEUDO[album.id];
  const destaque = corDestaque(album);

  // Volta ao topo ao trocar de álbum
  useEffect(() => {
    rolagem.current?.scrollTo({ top: 0 });
    rolagem.current?.focus({ preventScroll: true });
  }, [album.id]);

  return (
    <div
      ref={rolagem}
      role="dialog"
      aria-modal="true"
      aria-label={`Seção ${album.secao}`}
      tabIndex={-1}
      className="caderno fixed inset-0 z-50 overflow-y-auto overflow-x-clip outline-none transition-opacity duration-300"
      style={{ opacity: saindo ? 0 : 1, "--cor": destaque } as CSSProperties}
    >
      {/* Rabiscos de fundo na cor do disco */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[720px] overflow-hidden">
        <div className="reticula absolute -right-28 -top-28 h-[440px] w-[440px] rounded-full opacity-50" style={{ color: album.cor }} />
        <div className="reticula absolute -left-24 top-[420px] h-[260px] w-[260px] rounded-full text-amarelo opacity-60" />
      </div>

      {/* Topo (igual ao da estante) */}
      <header className="sticky top-0 z-20 border-b border-tinta/10 bg-papel/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 md:px-10">
          <button onClick={fechar} className="flex items-center gap-3" aria-label="Voltar à estante">
            <span className="grid h-10 w-10 rotate-[-4deg] place-items-center rounded-lg bg-tinta text-sm font-bold text-rosa shadow-[3px_3px_0_0_var(--color-rosa)]">
              JC
            </span>
            <span className="hidden text-sm font-semibold tracking-tight sm:block">← Estante</span>
          </button>
          <nav aria-label="Álbuns" className="hidden items-center gap-1 rounded-full border border-tinta/10 bg-white/80 p-1 md:flex">
            {ALBUNS.map((a) => (
              <button
                key={a.id}
                onClick={() => trocar(a)}
                aria-current={a.id === album.id ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${a.id === album.id ? "bg-tinta text-white" : "text-neutral-600 hover:bg-tinta/10"}`}
              >
                {a.secao}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={abrirTerminal}
              className="hidden items-center gap-2 rounded-full border-2 border-tinta bg-white px-3 py-1.5 font-mono text-xs transition-transform hover:-translate-y-0.5 sm:flex"
            >
              ❯_ terminal <kbd className="rounded bg-tinta/10 px-1.5 py-0.5 text-[10px]">Ctrl K</kbd>
            </button>
            <button
              onClick={fechar}
              aria-label="Fechar álbum"
              className="grid h-10 w-10 place-items-center rounded-full bg-tinta text-lg text-white transition-transform hover:rotate-90"
            >
              ×
            </button>
          </div>
        </div>
      </header>

      {/* Encarte */}
      <section key={album.id} className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 pb-12 pt-10 md:px-10 lg:grid-cols-[minmax(0,400px)_1fr] lg:gap-20 lg:pt-14">
        {/* Capa com o disco saindo */}
        <div className="sobe relative mx-auto w-[min(70vw,340px)] lg:mx-0 lg:w-[85%]">
          <div className="relative aspect-square">
            <div className="absolute inset-[4%] translate-x-[30%]">
              <Vinil album={album} girando className="h-full w-full" />
            </div>
            <div className="absolute inset-0 rotate-[-2deg] shadow-[8px_8px_0_0_var(--color-tinta)]">
              <Capa album={album} className="relative h-full w-full" prioridade />
              <span className="fita absolute -top-3 left-6 h-6 w-20 rotate-[-8deg]" />
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div
            className="sobe relative mb-5 inline-block rotate-[-2deg] rounded-md px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.18em] shadow-[3px_3px_0_0_var(--color-tinta)]"
            style={{ ...atraso(1), background: album.cor, color: album.tinta }}
          >
            <span className="fita absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 rotate-[-6deg]" />
            Álbum {String(indice + 1).padStart(2, "0")} · {album.chamada}
          </div>
          <h1 className="sobe text-[clamp(3.2rem,8vw,7rem)] font-bold leading-[0.9] tracking-[-0.045em]" style={atraso(2)}>
            {album.secao}
            <span style={{ color: destaque }}>.</span>
          </h1>

          {/* Ficha técnica */}
          <dl className="sobe mt-6 grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 border-y-2 border-tinta py-3 font-mono text-sm" style={atraso(3)}>
            <dt className="text-neutral-500">trilha</dt>
            <dd>
              {album.album} — {album.artista}
              {album.ano ? ` (${album.ano})` : ""}
            </dd>
            <dt className="text-neutral-500">faixas</dt>
            <dd>{FAIXAS[album.id]}</dd>
            <dt className="text-neutral-500">autor</dt>
            <dd>Júlio César</dd>
          </dl>

          {album.porque && (
            <blockquote
              className="sobe relative mt-6 max-w-xl rotate-[0.6deg] rounded-xl border-2 border-tinta bg-white p-4 pl-5 text-lg leading-relaxed shadow-[5px_5px_0_0_var(--cor)]"
              style={atraso(4)}
            >
              <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">Por que esse disco</span>
              {album.porque}
            </blockquote>
          )}
        </div>
      </section>

      {/* Conteúdo da seção */}
      <main key={`c-${album.id}`} className="relative z-10 mx-auto max-w-7xl px-5 pb-16 md:px-10">
        <Conteudo album={album} />
      </main>

      {/* Troca de disco */}
      <nav aria-label="Outros discos" className="relative z-10 mx-auto grid max-w-7xl gap-5 px-5 pb-10 sm:grid-cols-2 md:px-10">
        {[
          { a: anterior, rotulo: "← Disco anterior" },
          { a: proximo, rotulo: "Próximo disco →" },
        ].map(({ a, rotulo }, i) => (
          <button
            key={rotulo}
            onClick={() => trocar(a)}
            className={`group flex items-center gap-4 rounded-2xl border-[3px] border-tinta bg-white p-4 text-left shadow-[5px_5px_0_0_var(--color-tinta)] transition-transform hover:-translate-y-1 ${i === 1 ? "sm:flex-row-reverse sm:text-right" : ""}`}
          >
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md transition-transform group-hover:rotate-[-4deg]">
              <Capa album={a} className="relative h-full w-full" />
            </span>
            <span className="min-w-0">
              <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">{rotulo}</span>
              <span className="block truncate text-xl font-bold tracking-tight">{a.secao}</span>
              <span className="block truncate text-sm text-neutral-500">
                {a.album} — {a.artista}
              </span>
            </span>
          </button>
        ))}
      </nav>

      <footer className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-4 border-t border-tinta/10 px-5 py-6 text-sm text-neutral-500 md:px-10">
        <button onClick={fechar} className="font-medium text-tinta underline decoration-rosa decoration-2 underline-offset-4">
          Voltar à estante
        </button>
        <Mascote className="h-10 w-auto text-tinta" />
      </footer>
    </div>
  );
}
