"use client";

import { useRef, useState } from "react";
import type { Album } from "../dados/albuns";
import Vinil from "./Vinil";

const REPOUSO = -14; // agulha fora do disco
const TOCANDO = 6; // agulha apoiada no disco
const MINIMO_PARA_TOCAR = -4; // passou daqui, encostou no disco

const limitar = (v: number) => Math.max(-40, Math.min(22, v));

/**
 * Toca-discos da home. Arraste a agulha até o disco (ou clique no disco)
 * para tocar o álbum que está na vitrola.
 */
export default function TocaDiscos({ album, tocar }: { album: Album; tocar: () => void }) {
  const [angulo, setAngulo] = useState(REPOUSO);
  const [arrastando, setArrastando] = useState(false);
  const pivo = useRef<HTMLSpanElement>(null);
  const inicio = useRef({ ponteiro: 0, braco: 0 });
  const tocando = angulo >= MINIMO_PARA_TOCAR && !arrastando;

  const anguloDoPonteiro = (x: number, y: number) => {
    const r = pivo.current!.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    // 0° = apontando para baixo; positivo = girando para a esquerda (sobre o disco)
    return (Math.atan2(cx - x, y - cy) * 180) / Math.PI;
  };

  const soltarNoDisco = () => {
    setAngulo(TOCANDO);
    setTimeout(tocar, 450);
    setTimeout(() => setAngulo(REPOUSO), 1600);
  };

  const aoApertar = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    inicio.current = { ponteiro: anguloDoPonteiro(e.clientX, e.clientY), braco: angulo };
    setArrastando(true);
  };

  const aoMover = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!arrastando) return;
    const delta = anguloDoPonteiro(e.clientX, e.clientY) - inicio.current.ponteiro;
    setAngulo(limitar(inicio.current.braco + delta));
  };

  const aoSoltar = () => {
    if (!arrastando) return;
    setArrastando(false);
    if (angulo >= MINIMO_PARA_TOCAR) soltarNoDisco();
    else setAngulo(REPOUSO);
  };

  return (
    <div className="group relative aspect-[1.15] w-full rotate-[1.5deg] rounded-[28px] bg-tinta shadow-[10px_10px_0_0_var(--color-rosa)] transition-transform hover:rotate-0">
      {/* Disco: clicar também toca */}
      <button
        onClick={soltarNoDisco}
        aria-label={`Tocar o álbum ${album.secao}: ${album.album}, de ${album.artista}`}
        className="absolute inset-y-6 left-6 aspect-square rounded-full outline-none focus-visible:ring-4 focus-visible:ring-rosa"
      >
        <Vinil key={album.id} album={album} girando className="h-full w-full" />
      </button>

      {/* Braço */}
      <div className="absolute right-[7%] top-6 aspect-[1/2] h-[72%]">
        <span ref={pivo} className="absolute left-[78%] top-[11%] h-0 w-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            transformOrigin: "78% 11%",
            transform: `rotate(${angulo}deg)`,
            transition: arrastando ? "none" : "transform 600ms var(--ease-mola)",
          }}
        >
          <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 200" fill="none" aria-hidden="true">
            <circle cx="78" cy="22" r="16" fill="#3a3540" />
            <circle cx="78" cy="22" r="6" fill="#bbb" />
            <path d="M78 22 L 70 150 L 40 182" stroke="#d9d9d9" strokeWidth="5" strokeLinecap="round" />
            <rect x="24" y="174" width="26" height="14" rx="3" fill="#f49ac1" transform="rotate(-38 37 181)" />
          </svg>
          {/* Alça na ponta da agulha: é ela que o visitante arrasta */}
          <button
            aria-label={`Agulha: arraste até o disco para tocar ${album.secao} (Enter também toca)`}
            onPointerDown={aoApertar}
            onPointerMove={aoMover}
            onPointerUp={aoSoltar}
            onPointerCancel={aoSoltar}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                soltarNoDisco();
              }
            }}
            className={`pointer-events-auto absolute left-[37%] top-[90.5%] h-12 w-12 -translate-x-1/2 -translate-y-1/2 touch-none rounded-full outline-none ring-rosa/0 transition-shadow hover:ring-4 hover:ring-rosa/40 focus-visible:ring-4 focus-visible:ring-rosa ${arrastando ? "cursor-grabbing" : "cursor-grab"}`}
          />
        </div>
      </div>

      {/* Dica + o que está na vitrola */}
      <span
        className={`pointer-events-none absolute right-5 top-[62%] rotate-[-4deg] font-mono text-[11px] text-rosa transition-opacity ${tocando ? "opacity-0" : "opacity-100"}`}
        aria-hidden="true"
      >
        ↖ arraste a agulha
      </span>
      <div className="absolute bottom-5 right-6 flex items-center gap-2 text-left">
        <span className="eq flex h-4 items-end gap-[3px]" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-full w-[3px] rounded-full" style={{ background: album.cor }} />
          ))}
        </span>
        <span className="font-mono text-[10px] uppercase leading-tight tracking-widest text-white/70">
          na vitrola
          <span className="block max-w-[9rem] truncate text-white">{album.secao}</span>
        </span>
      </div>
    </div>
  );
}
