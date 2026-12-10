"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ALBUNS, type Album, type SecaoId } from "../dados/albuns";
import Image from "next/image";
import Capa from "./Capa";
import Vinil from "./Vinil";
import Mascote from "./Mascote";
import Player from "./Player";
import TocaDiscos from "./TocaDiscos";
import Terminal from "./Terminal";

type Fase = "inicio" | "voando" | "vinil" | "abrindo" | "aberto" | "fechando";
type Abertura = { album: Album; fase: Fase; origem?: { x: number; y: number; escala: number } };

/** Quanto tempo cada etapa da animação dura (ms). */
const DURACAO: Partial<Record<Fase, number>> = { voando: 650, vinil: 620, abrindo: 900, fechando: 320 };
const PROXIMA: Partial<Record<Fase, Fase>> = { voando: "vinil", vinil: "abrindo", abrindo: "aberto" };

const buscar = (id: string) => ALBUNS.find((a) => a.id === id);
const tamanhoPalco = () => Math.min(window.innerWidth * 0.62, window.innerHeight * 0.52, 420);
const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Estante() {
  const [aberta, setAberta] = useState<Abertura | null>(null);
  const [terminal, setTerminal] = useState(false);
  const capas = useRef<Partial<Record<SecaoId, HTMLButtonElement | null>>>({});
  const empurrouHistorico = useRef(false);

  /* ── abrir / fechar ── */

  const abrir = useCallback((album: Album) => {
    const botao = capas.current[album.id];
    const capa = botao?.querySelector<HTMLElement>("[data-capa]");
    history.pushState(null, "", `#${album.id}`);
    empurrouHistorico.current = true;

    if (!capa || semMovimento()) {
      setAberta({ album, fase: "aberto" });
      return;
    }
    const r = capa.getBoundingClientRect();
    const S = tamanhoPalco();
    setAberta({
      album,
      fase: "inicio",
      origem: {
        x: r.left + r.width / 2 - window.innerWidth / 2,
        y: r.top + r.height / 2 - window.innerHeight / 2,
        escala: r.width / S,
      },
    });
  }, []);

  const fechar = useCallback(() => {
    if (empurrouHistorico.current) {
      empurrouHistorico.current = false;
      history.back(); // o popstate abaixo fecha
      return;
    }
    history.replaceState(null, "", location.pathname);
    setAberta((a) => (a ? { ...a, fase: "fechando" } : a));
  }, []);

  /** Troca de álbum dentro da seção (setas do player), sem a animação completa. */
  const trocar = useCallback((album: Album) => {
    history.replaceState(null, "", `#${album.id}`);
    setAberta({ album, fase: "aberto" });
  }, []);

  // Avança as etapas da animação
  useEffect(() => {
    if (!aberta) return;
    const { fase } = aberta;
    if (fase === "inicio") {
      const id = requestAnimationFrame(() =>
        requestAnimationFrame(() => setAberta((a) => (a && a.fase === "inicio" ? { ...a, fase: "voando" } : a))),
      );
      return () => cancelAnimationFrame(id);
    }
    const ms = DURACAO[fase];
    if (!ms) return;
    const t = setTimeout(() => {
      if (fase === "fechando") {
        const id = aberta.album.id;
        setAberta(null);
        requestAnimationFrame(() => capas.current[id]?.focus());
      } else {
        setAberta((a) => (a && a.fase === fase ? { ...a, fase: PROXIMA[fase]! } : a));
      }
    }, ms);
    return () => clearTimeout(t);
  }, [aberta]);

  // Abre direto pelo endereço (#projetos) e reage ao botão voltar do navegador
  useEffect(() => {
    const sincronizar = () => {
      const album = buscar(location.hash.slice(1));
      if (album) {
        setAberta((a) => (a?.album.id === album.id ? a : { album, fase: "aberto" }));
      } else {
        empurrouHistorico.current = false;
        setAberta((a) => (a && a.fase !== "fechando" ? { ...a, fase: "fechando" } : a));
      }
    };
    const id = requestAnimationFrame(() => {
      if (buscar(location.hash.slice(1))) sincronizar();
    });
    window.addEventListener("popstate", sincronizar);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("popstate", sincronizar);
    };
  }, []);

  // Ctrl+K ou / abre o terminal
  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      const digitando = (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !digitando)) {
        e.preventDefault();
        setTerminal((t) => !t);
      }
    };
    window.addEventListener("keydown", atalho);
    return () => {
      window.removeEventListener("keydown", atalho);
    };
  }, []);

  // Esc fecha; trava a rolagem da página de fundo
  useEffect(() => {
    if (!aberta) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && !terminal && fechar();
    window.addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
    };
  }, [aberta, fechar, terminal]);

  const emAnimacao = aberta && ["inicio", "voando", "vinil", "abrindo"].includes(aberta.fase);

  return (
    <>
      <Home abrir={abrir} capas={capas} escondida={emAnimacao ? aberta.album.id : null} abrirTerminal={() => setTerminal(true)} />
      {emAnimacao && <Palco abertura={aberta} />}
      {aberta && (aberta.fase === "aberto" || aberta.fase === "fechando") && (
        <Player album={aberta.album} saindo={aberta.fase === "fechando"} fechar={fechar} trocar={trocar} abrirTerminal={() => setTerminal(true)} />
      )}
      <Terminal aberto={terminal} fechar={() => setTerminal(false)} abrir={abrir} />
    </>
  );
}

/* ─────────────────────────── HOME ─────────────────────────── */

function Home({
  abrir,
  capas,
  escondida,
  abrirTerminal,
}: {
  abrir: (a: Album) => void;
  capas: React.RefObject<Partial<Record<SecaoId, HTMLButtonElement | null>>>;
  escondida: SecaoId | null;
  abrirTerminal: () => void;
}) {
  const [naVitrola, setNaVitrola] = useState(ALBUNS[0]);
  const preVisualizar = (a: Album) => setNaVitrola(a);
  return (
    <div className="caderno relative min-h-dvh overflow-x-clip">
      {/* Rabiscos de fundo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="reticula absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full text-rosa opacity-60" />
        <div className="reticula absolute -bottom-32 -left-20 h-[360px] w-[360px] rounded-full text-amarelo opacity-70" />
        <svg className="absolute left-[46%] top-28 h-16 w-16 text-azul" viewBox="0 0 40 40" fill="none">
          <path d="M20 3 L23 16 L36 20 L23 24 L20 37 L17 24 L4 20 L17 16 Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
        <svg className="absolute right-[3%] top-[52%] h-20 w-36 text-vermelho opacity-80" viewBox="0 0 160 60" fill="none">
          <path d="M4 40 C 24 4, 40 64, 60 30 S 96 2, 116 34 S 148 52, 156 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>

      {/* Topo */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 md:px-10">
        <a href="#" className="flex items-center gap-3" aria-label="Júlio César">
          <span className="grid h-10 w-10 rotate-[-4deg] place-items-center rounded-lg bg-tinta text-sm font-bold text-rosa shadow-[3px_3px_0_0_var(--color-rosa)]">
            JC
          </span>
          <span className="hidden text-sm font-semibold tracking-tight sm:block">Júlio César</span>
        </a>
        <nav aria-label="Álbuns" className="hidden items-center gap-1 rounded-full border border-tinta/10 bg-white/80 p-1 backdrop-blur md:flex">
          {ALBUNS.map((a) => (
            <button key={a.id} onClick={() => abrir(a)} className="rounded-full px-3.5 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-tinta hover:text-white">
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
          <a
            href="https://github.com/juliocesarcosta-dev"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-tinta px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-700"
          >
            GitHub ↗
          </a>
        </div>
      </header>

      {/* Herói */}
      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 pb-10 pt-6 md:px-10 lg:grid-cols-[1.25fr_1fr] lg:pt-12">
        <div>
          <div className="relative mb-6 inline-block rotate-[-2deg] rounded-md bg-amarelo px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.18em] shadow-[3px_3px_0_0_var(--color-tinta)]">
            <span className="fita absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 rotate-[-6deg]" />
            programação × música
          </div>
          <h1 className="text-[clamp(3.4rem,9vw,8rem)] font-bold leading-[0.9] tracking-[-0.045em]">
            Júlio
            <br />
            César<span className="text-rosa">.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-700 md:text-xl">
            Desenvolvedor <strong className="font-semibold text-tinta">full-stack</strong> e gestor do NARA. Escrevo código
            do jeito que escuto música: em camadas. <span className="text-neutral-500">Cada seção deste site é um álbum. Escolha um disco.</span>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => abrir(ALBUNS[1])}
              className="rounded-full bg-tinta px-5 py-3 text-sm font-medium text-white shadow-[4px_4px_0_0_var(--color-rosa)] transition-transform hover:-translate-y-0.5"
            >
              ▶ Ouvir projetos
            </button>
            <button
              onClick={() => abrir(ALBUNS[ALBUNS.length - 1])}
              className="rounded-full border-2 border-tinta bg-white px-5 py-3 text-sm font-medium transition-transform hover:-translate-y-0.5"
            >
              Fale comigo
            </button>
          </div>
        </div>

        {/* Toca-discos + polaroid */}
        <div className="relative mx-auto w-full max-w-[460px] pb-10 lg:pb-0">
        <TocaDiscos album={naVitrola} tocar={() => abrir(naVitrola)} />
        <figure className="absolute -bottom-2 -left-4 w-32 rotate-[-7deg] bg-white p-2 pb-7 shadow-[0_14px_28px_-10px_rgba(0,0,0,0.4)] transition-transform duration-300 ease-[var(--ease-mola)] hover:rotate-[-2deg] hover:scale-105 md:-left-10 md:w-40 lg:-bottom-8">
          <span className="fita absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[5deg]" />
          <div className="relative aspect-square overflow-hidden bg-neutral-200">
            <Image src="/eu/sala.jpg" alt="Júlio César sorrindo, de jaqueta marrom" fill sizes="160px" className="object-cover" priority />
          </div>
          <figcaption className="absolute inset-x-0 bottom-1.5 text-center font-mono text-[11px] text-neutral-600">o próprio</figcaption>
        </figure>
        </div>
      </section>

      {/* Discografia */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-16 md:px-10">
        <div className="mb-6 flex items-end justify-between gap-4 border-b-2 border-tinta pb-3">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Discografia</h2>
          <span className="font-mono text-xs text-neutral-500">{ALBUNS.length} álbuns · passe o mouse para pôr na vitrola, clique para abrir</span>
        </div>
        <ol className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {ALBUNS.map((a, i) => (
            <li key={a.id}>
              <button
                ref={(el) => {
                  capas.current[a.id] = el;
                }}
                onClick={() => abrir(a)}
                onMouseEnter={() => preVisualizar(a)}
                onFocus={() => preVisualizar(a)}
                aria-label={`Abrir o álbum ${a.secao}: ${a.album}, de ${a.artista}`}
                className="group block w-full text-left outline-none"
                style={{ "--giro": `${[-2.5, 1.8, -1.2, 2.4, -1.8, 1.4][i % 6]}deg` } as CSSProperties}
              >
                <div
                  className="relative aspect-square rotate-[var(--giro)] transition-transform duration-300 ease-[var(--ease-mola)] group-hover:-translate-y-1.5 group-hover:rotate-0 group-focus-visible:rotate-0"
                  style={{ opacity: escondida === a.id ? 0 : 1 }}
                >
                  <div className="absolute inset-[3%] transition-transform duration-500 ease-[var(--ease-disco)] group-hover:translate-x-[24%] group-focus-visible:translate-x-[24%]">
                    <Vinil album={a} className="h-full w-full" />
                  </div>
                  <div data-capa className="absolute inset-0 shadow-[0_14px_24px_-12px_rgba(0,0,0,0.45)] ring-2 ring-transparent transition group-focus-visible:ring-tinta">
                    <Capa album={a} className="relative h-full w-full" />
                  </div>
                </div>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">
                  {String(i + 1).padStart(2, "0")} · {a.chamada}
                </p>
                <p className="mt-1 text-lg font-semibold leading-tight tracking-tight">{a.secao}</p>
                <p className="text-sm text-neutral-500">
                  {a.album} — {a.artista}
                </p>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <footer className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-4 border-t border-tinta/10 px-5 py-6 text-sm text-neutral-500 md:px-10">
        <span>© {new Date().getFullYear()} Júlio César Costa da Silva</span>
        <Mascote className="h-10 w-auto text-tinta" />
      </footer>
    </div>
  );
}

/* ─────────────────── PALCO: a animação do disco ─────────────────── */

function Palco({ abertura }: { abertura: Abertura }) {
  const { album, fase, origem } = abertura;
  const antes = fase === "inicio";
  const vinilFora = fase === "vinil" || fase === "abrindo";
  const abrindo = fase === "abrindo";

  const transformacao =
    antes && origem ? `translate(${origem.x}px, ${origem.y}px) scale(${origem.escala})` : abrindo ? "translateX(-10%) scale(1.08)" : vinilFora ? "translateX(-22%)" : "none";

  return (
    <div className="fixed inset-0 z-40" aria-hidden="true">
      {/* Fundo escurece e depois a cor do álbum toma a tela a partir do centro */}
      <div className="absolute inset-0 bg-tinta/40 backdrop-blur-[2px] transition-opacity duration-500" style={{ opacity: antes ? 0 : 1 }} />
      <div
        className="absolute inset-0 transition-[clip-path] duration-[900ms] ease-[var(--ease-disco)]"
        style={{ background: album.cor, clipPath: abrindo ? "circle(150% at 50% 50%)" : "circle(0% at 50% 50%)" }}
      />

      <div
        className="absolute left-1/2 top-1/2 [perspective:1600px]"
        style={{ width: "min(62vw, 52vh, 420px)", height: "min(62vw, 52vh, 420px)", marginLeft: "calc(min(62vw, 52vh, 420px) / -2)", marginTop: "calc(min(62vw, 52vh, 420px) / -2)" }}
      >
        <div
          className="relative h-full w-full [transform-style:preserve-3d]"
          style={{
            transform: transformacao,
            transition: antes ? "none" : "transform 650ms var(--ease-disco)",
          }}
        >
          {/* Vinil sai da capa */}
          <div
            className="absolute inset-[3%]"
            style={{
              transform: vinilFora ? "translateX(52%)" : "none",
              transition: "transform 620ms var(--ease-disco)",
            }}
          >
            <Vinil album={album} girando={vinilFora} className="h-full w-full" />
          </div>

          {/* Interior do encarte (aparece quando a capa abre) */}
          <div className="absolute inset-0 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]" style={{ background: album.corApoio }}>
            <div className="flex h-full flex-col justify-end gap-2 p-[8%]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "#1d1a1f" }}>
                Faixa de abertura
              </span>
              <span className="text-[clamp(1.4rem,5vmin,2.6rem)] font-bold leading-none tracking-tight" style={{ color: "#1d1a1f" }}>
                {album.secao}
              </span>
            </div>
          </div>

          {/* Capa (gatefold) abrindo para a esquerda */}
          <div
            className="absolute inset-0 origin-left [transform-style:preserve-3d]"
            style={{
              transform: abrindo ? "rotateY(-168deg)" : "rotateY(0deg)",
              transition: "transform 900ms var(--ease-disco)",
            }}
          >
            <div className="absolute inset-0 [backface-visibility:hidden]">
              <Capa album={album} className="relative h-full w-full" prioridade />
            </div>
            <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ background: album.corApoio }}>
              <div className="flex h-full flex-col gap-2 p-[8%] opacity-60">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span key={i} className="h-[3%] rounded-full bg-tinta/30" style={{ width: `${55 + ((i * 37) % 40)}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

