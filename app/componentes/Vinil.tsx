import type { Album } from "../dados/albuns";

/** Disco de vinil com selo central na cor do álbum. */
export default function Vinil({ album, girando = false, className = "" }: { album: Album; girando?: boolean; className?: string }) {
  return (
    <div className={`sulcos relative aspect-square rounded-full shadow-[0_10px_30px_-8px_rgba(0,0,0,0.5)] ${className}`}>
      <div className={`absolute inset-0 rounded-full ${girando ? "gira" : ""}`}>
        <div className="brilho-vinil absolute inset-0 rounded-full" />
        <div
          className="absolute left-1/2 top-1/2 grid aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
          style={{ background: album.cor }}
        >
          <span
            className="absolute top-[18%] max-w-[80%] truncate font-mono text-[clamp(5px,0.9vmin,9px)] font-bold uppercase tracking-wider"
            style={{ color: album.tinta }}
          >
            {album.secao}
          </span>
          <span className="h-[10%] w-[10%] rounded-full bg-papel" />
        </div>
      </div>
    </div>
  );
}
