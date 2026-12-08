import Image from "next/image";
import type { Album } from "../dados/albuns";

/**
 * Capa do álbum. Usa a imagem configurada em dados/albuns.ts; sem imagem,
 * desenha uma capa própria em SVG. Quem usa define a posição pelo className.
 */
export default function Capa({ album, className = "", prioridade = false }: { album: Album; className?: string; prioridade?: boolean }) {
  if (album.capa) {
    return (
      <div className={`overflow-hidden bg-tinta ${className}`}>
        <Image
          src={album.capa}
          alt={`Capa de ${album.album}, de ${album.artista}`}
          fill
          sizes="(max-width: 768px) 70vw, 420px"
          className="object-cover"
          priority={prioridade}
        />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`} style={{ background: album.cor }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" role="img" aria-label={`Capa de ${album.album}`}>
        <ArteCapa album={album} />
        <text x="7" y="86" fontSize={album.album.length > 14 ? 7 : 9.5} fontWeight="700" fill={album.tinta} fontFamily="var(--font-geist)" letterSpacing="-0.4">
          {album.album}
        </text>
        <text x="7" y="94" fontSize="4.2" fill={album.tinta} fillOpacity="0.75" fontFamily="var(--font-geist-mono)" letterSpacing="0.6">
          {album.artista.toUpperCase()}
          {album.ano ? ` · ${album.ano}` : ""}
        </text>
      </svg>
      {/* textura de papel envelhecido */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_55%)] mix-blend-soft-light" />
    </div>
  );
}

function ArteCapa({ album }: { album: Album }) {
  const { tinta, corApoio } = album;
  switch (album.id) {
    case "sobre":
      // Sol nascendo sobre listras: do hardware à nuvem
      return (
        <g>
          <circle cx="62" cy="40" r="24" fill={corApoio} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="0" y={44 + i * 5.2} width="100" height="2.6" fill={album.cor} />
          ))}
          <path d="M10 26 q6 -8 12 0 t12 0" stroke={tinta} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <rect x="7" y="9" width="17" height="7" rx="1.5" fill={tinta} />
          <text x="9.2" y="14.2" fontSize="4.2" fill={album.cor} fontFamily="var(--font-geist-mono)" fontWeight="700">
            ESP32
          </text>
          <path d="M74 14 h14 a5 5 0 0 1 0 10 h-18 a4 4 0 0 1 4 -10z" fill="#fff" fillOpacity="0.9" />
        </g>
      );
    case "projetos":
      // Teclas / pixels: um projeto por quadradinho
      return (
        <g>
          {Array.from({ length: 30 }).map((_, i) => {
            const x = 8 + (i % 6) * 14;
            const y = 8 + Math.floor(i / 6) * 12.5;
            const destaque = [4, 9, 15, 22].includes(i);
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width="11"
                height="9.5"
                rx="1.6"
                fill={destaque ? "#f49ac1" : i % 7 === 0 ? tinta : corApoio}
                transform={`rotate(${(i % 5) - 2} ${x + 5} ${y + 5})`}
              />
            );
          })}
        </g>
      );
    case "nara":
      // Rede de nós: dados conectados
      return (
        <g>
          {[
            [20, 18, 52, 30],
            [52, 30, 80, 14],
            [52, 30, 44, 58],
            [20, 18, 14, 48],
            [14, 48, 44, 58],
            [44, 58, 78, 52],
            [80, 14, 78, 52],
          ].map(([a, b, c, d], i) => (
            <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={corApoio} strokeWidth="1.4" />
          ))}
          {[
            [20, 18, 4, "#ffa62b"],
            [52, 30, 5.5, "#fff"],
            [80, 14, 3.5, "#ffa62b"],
            [14, 48, 3, "#fff"],
            [44, 58, 4.5, "#ffd23f"],
            [78, 52, 3.2, "#fff"],
          ].map(([x, y, r, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={c as string} />
          ))}
        </g>
      );
    case "equipamento":
      // Botões de pedal e uma onda
      return (
        <g>
          {[
            [24, 24, 11],
            [56, 22, 8],
            [82, 30, 6],
          ].map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={tinta} />
              <circle cx={x} cy={y} r={r * 0.72} fill="#1d1a1f" />
              <line x1={x} y1={y} x2={x + r * 0.5} y2={y - r * 0.5} stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          ))}
          <path
            d="M4 58 C 14 40, 22 76, 32 58 S 50 40, 60 58 S 78 76, 96 52"
            stroke={corApoio}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="86" cy="66" r="3" fill="#ffd23f" />
        </g>
      );
    case "wrapped":
      // Barras de equalizador: as "mais tocadas"
      return (
        <g>
          {[38, 62, 48, 74, 30, 56, 44, 68].map((h, i) => (
            <rect key={i} x={8 + i * 11} y={70 - h} width="7.5" height={h} rx="2" fill={["#ffd23f", "#f49ac1", "#ffffff", "#5bc27a"][i % 4]} />
          ))}
          <circle cx="84" cy="14" r="7" fill="#ffd23f" />
          <text x="78.6" y="16.4" fontSize="6.5" fontWeight="800" fill="#7c3aed" fontFamily="var(--font-geist)">
            #1
          </text>
        </g>
      );
    case "contato":
      // Ingresso / holofote
      return (
        <g>
          <path d="M50 -5 L 20 75 L 80 75 Z" fill="#fff" fillOpacity="0.08" />
          <path d="M50 -5 L 34 75 L 66 75 Z" fill="#fff" fillOpacity="0.08" />
          {[
            [18, 22, "#f49ac1"],
            [80, 18, "#ffd23f"],
            [72, 48, "#4a7bd0"],
            [24, 54, "#e5484d"],
          ].map(([x, y, c], i) => (
            <path
              key={i}
              d={`M${x} ${(y as number) - 5} L${(x as number) + 1.6} ${(y as number) - 1.6} L${(x as number) + 5} ${y} L${(x as number) + 1.6} ${(y as number) + 1.6} L${x} ${(y as number) + 5} L${(x as number) - 1.6} ${(y as number) + 1.6} L${(x as number) - 5} ${y} L${(x as number) - 1.6} ${(y as number) - 1.6} Z`}
              fill={c as string}
            />
          ))}
          <rect x="30" y="58" width="40" height="5" rx="2.5" fill={corApoio} />
        </g>
      );
  }
}
