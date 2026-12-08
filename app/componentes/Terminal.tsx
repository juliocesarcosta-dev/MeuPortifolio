"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ALBUNS, type Album } from "../dados/albuns";

type Linha = { tipo: "entrada" | "saida" | "erro"; texto: ReactNode };

const COMANDOS = ["help", "ls", "play", "whoami", "wrapped", "contato", "github", "clear", "exit"];

const BOAS_VINDAS: Linha[] = [
  { tipo: "saida", texto: "setlist v1.0 · digite help para ver os comandos" },
];

/**
 * Terminal de setlist (Ctrl+K ou /). Abre álbuns por comando.
 */
export default function Terminal({ aberto, fechar, abrir }: { aberto: boolean; fechar: () => void; abrir: (a: Album) => void }) {
  const [linhas, setLinhas] = useState<Linha[]>(BOAS_VINDAS);
  const [valor, setValor] = useState("");
  const historico = useRef<string[]>([]);
  const posicao = useRef(-1);
  const entrada = useRef<HTMLInputElement>(null);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (aberto) entrada.current?.focus();
  }, [aberto]);

  useEffect(() => {
    fim.current?.scrollIntoView({ block: "end" });
  }, [linhas]);

  if (!aberto) return null;

  const imprimir = (...novas: Linha[]) => setLinhas((l) => [...l, ...novas]);
  const saida = (texto: ReactNode): Linha => ({ tipo: "saida", texto });

  const tocarAlbum = (album: Album) => {
    imprimir(saida(`▶ tocando ${album.secao}: ${album.album} — ${album.artista}`));
    setTimeout(() => {
      fechar();
      abrir(album);
    }, 350);
  };

  const executar = (bruto: string) => {
    const comando = bruto.trim();
    imprimir({ tipo: "entrada", texto: comando });
    if (!comando) return;
    historico.current.unshift(comando);
    posicao.current = -1;
    const [cmd, ...args] = comando.toLowerCase().split(/\s+/);
    const alvo = args.join(" ");

    switch (cmd) {
      case "help":
      case "ajuda":
        imprimir(
          saida(
            <span className="grid grid-cols-[9rem_1fr] gap-x-3">
              {[
                ["ls", "lista os álbuns da estante"],
                ["play <álbum>", "abre um álbum (ex.: play nara)"],
                ["whoami", "quem está no palco"],
                ["wrapped", "retrospectiva do GitHub"],
                ["contato", "canais e bilheteria"],
                ["github", "abre o GitHub em outra aba"],
                ["clear", "limpa a tela"],
                ["exit", "fecha o terminal (Esc)"],
              ].map(([c, d]) => (
                <span key={c} className="contents">
                  <span className="text-amarelo">{c}</span>
                  <span>{d}</span>
                </span>
              ))}
            </span>,
          ),
        );
        break;
      case "ls":
        imprimir(
          saida(
            <span className="flex flex-col">
              {ALBUNS.map((a, i) => (
                <span key={a.id}>
                  <span className="text-white/40">{String(i + 1).padStart(2, "0")}</span>{" "}
                  <span className="text-amarelo">{a.id.padEnd(12, " ")}</span>
                  <span className="text-white/70">
                    {a.album} — {a.artista}
                  </span>
                </span>
              ))}
            </span>,
          ),
        );
        break;
      case "play":
      case "cd":
      case "open":
      case "abrir": {
        const album = ALBUNS.find((a) => a.id === alvo || a.secao.toLowerCase() === alvo || String(ALBUNS.indexOf(a) + 1) === alvo);
        if (album) tocarAlbum(album);
        else imprimir({ tipo: "erro", texto: alvo ? `álbum não encontrado: ${alvo} (veja ls)` : "uso: play <álbum>" });
        break;
      }
      case "whoami":
        imprimir(
          saida("Júlio César Costa da Silva · desenvolvedor full-stack (foco em back-end) · gestor do NARA · Eng. da Computação na UEMA · São Luís, MA"),
        );
        break;
      case "wrapped":
        tocarAlbum(ALBUNS.find((a) => a.id === "wrapped")!);
        break;
      case "contato":
        imprimir(saida("e-mail: juliocesar2006n@hotmail.com · linkedin: in/jjuliocesar-silva"));
        tocarAlbum(ALBUNS.find((a) => a.id === "contato")!);
        break;
      case "github":
        window.open("https://github.com/CapJul", "_blank", "noopener,noreferrer");
        imprimir(saida("abrindo github.com/CapJul ↗"));
        break;
      case "clear":
      case "limpar":
        setLinhas([]);
        break;
      case "exit":
      case "sair":
        fechar();
        break;
      case "sudo":
        imprimir({ tipo: "erro", texto: "permissão negada: só o roadie pode mexer no amplificador." });
        break;
      default:
        imprimir({ tipo: "erro", texto: `comando não encontrado: ${cmd} (digite help)` });
    }
  };

  const completar = () => {
    const partes = valor.split(/\s+/);
    if (partes.length <= 1) {
      const opcoes = COMANDOS.filter((c) => c.startsWith(partes[0]));
      if (opcoes.length === 1) setValor(`${opcoes[0]} `);
      else if (opcoes.length > 1) imprimir(saida(opcoes.join("  ")));
    } else {
      const opcoes = ALBUNS.map((a) => a.id).filter((id) => id.startsWith(partes[1] ?? ""));
      if (opcoes.length === 1) setValor(`${partes[0]} ${opcoes[0]}`);
      else if (opcoes.length > 1) imprimir(saida(opcoes.join("  ")));
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-tinta/40 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={fechar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Terminal de setlist"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border-[3px] border-tinta bg-[#17141a] font-mono text-sm text-white shadow-[8px_8px_0_0_var(--color-rosa)]"
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-vermelho" />
          <span className="h-3 w-3 rounded-full bg-amarelo" />
          <span className="h-3 w-3 rounded-full bg-[#5bc27a]" />
          <span className="ml-2 text-xs text-white/50">julio@estante: ~/setlist</span>
          <button onClick={fechar} className="ml-auto rounded px-2 text-xs text-white/50 hover:bg-white/10 hover:text-white" aria-label="Fechar terminal">
            esc
          </button>
        </div>
        <div className="max-h-[50vh] overflow-y-auto px-4 py-3" onClick={() => entrada.current?.focus()}>
          {linhas.map((l, i) => (
            <div key={i} className={`py-0.5 leading-relaxed ${l.tipo === "erro" ? "text-[#ff8a8e]" : l.tipo === "entrada" ? "text-white" : "text-white/75"}`}>
              {l.tipo === "entrada" && <span className="text-rosa">❯ </span>}
              {l.texto}
            </div>
          ))}
          <form
            className="flex items-center gap-2 py-0.5"
            onSubmit={(e) => {
              e.preventDefault();
              executar(valor);
              setValor("");
            }}
          >
            <span className="text-rosa">❯</span>
            <input
              ref={entrada}
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  fechar();
                } else if (e.key === "Tab") {
                  e.preventDefault();
                  completar();
                } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  const h = historico.current;
                  posicao.current = Math.max(-1, Math.min(h.length - 1, posicao.current + (e.key === "ArrowUp" ? 1 : -1)));
                  setValor(posicao.current === -1 ? "" : h[posicao.current]);
                }
              }}
              aria-label="Comando"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="flex-1 bg-transparent text-white caret-rosa outline-none placeholder:text-white/30"
              placeholder="play projetos"
            />
          </form>
          <div ref={fim} />
        </div>
      </div>
    </div>
  );
}
