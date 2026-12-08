"use client";

import Image from "next/image";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { Album } from "../dados/albuns";
import {
  ROTULO_STATUS,
  formacaoNara,
  pesquisasNara,
  projetosNara,
  projetosPessoais,
  type Projeto,
  type Status,
} from "../dados/projetos";
import Mascote from "./Mascote";

export const atraso = (n: number) => ({ "--atraso": n }) as CSSProperties;

/** Cor legível sobre o papel creme. */
const destaque = (a: Album) => (a.cor === "#a9abaf" ? "#6b6e73" : a.cor);

/* ───────────── peças compartilhadas (caderno da estante) ───────────── */

const COR_STATUS: Record<Status, string> = {
  "em-andamento": "#ffd23f",
  concluido: "#5bc27a",
  planejado: "#4a7bd0",
  estudo: "#a3a3a3",
};

function Status({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-tinta bg-white px-2.5 py-0.5 font-mono text-[11px]">
      <span className="h-2 w-2 shrink-0 rounded-full border border-tinta" style={{ background: COR_STATUS[status] }} />
      {ROTULO_STATUS[status]}
    </span>
  );
}

function Botao({ href, children, forte = false }: { href: string; children: ReactNode; forte?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={
        forte
          ? "inline-flex items-center gap-1 rounded-full bg-tinta px-4 py-2 text-sm font-medium text-white shadow-[3px_3px_0_0_var(--cor)] transition-transform hover:-translate-y-0.5"
          : "inline-flex items-center gap-1 rounded-full border-2 border-tinta bg-white px-4 py-2 text-sm font-medium transition-transform hover:-translate-y-0.5"
      }
    >
      {children} <span aria-hidden="true">↗</span>
    </a>
  );
}

export function Titulo({ children, detalhe }: { children: ReactNode; detalhe?: ReactNode }) {
  return (
    <div className="sobe mb-5 mt-14 flex items-end justify-between gap-4 border-b-2 border-tinta pb-3 first:mt-0">
      <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{children}</h2>
      {detalhe && <span className="font-mono text-xs text-neutral-500">{detalhe}</span>}
    </div>
  );
}

/** Tracklist: cada projeto é uma faixa do lado do disco. Clique para ver detalhes e links. */
export function Tracklist({ projetos, cor, inicio = 1 }: { projetos: Projeto[]; cor: string; inicio?: number }) {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <ol className="sobe flex flex-col" data-faixa>
      {projetos.map((p, i) => {
        const numero = i + inicio;
        const tocando = aberta === p.nome;
        return (
          <li key={p.nome} className="border-b border-dashed border-tinta/25 last:border-0">
            <div
              className={`group grid cursor-pointer grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-4 rounded-xl px-3 py-3.5 transition-colors md:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,0.9fr)_auto_auto] ${tocando ? "bg-white" : "hover:bg-white/70"}`}
              onClick={() => setAberta(tocando ? null : p.nome)}
            >
              <span className="flex justify-center font-mono text-sm text-neutral-500">
                {tocando ? (
                  <span className="eq flex h-4 items-end gap-[2px]" aria-hidden="true">
                    {[0, 1, 2, 3].map((k) => (
                      <span key={k} className="h-full w-[3px] rounded-full" style={{ background: cor }} />
                    ))}
                  </span>
                ) : (
                  String(numero).padStart(2, "0")
                )}
              </span>
              <span className="min-w-0">
                <button
                  aria-expanded={tocando}
                  onClick={(e) => {
                    e.stopPropagation();
                    setAberta(tocando ? null : p.nome);
                  }}
                  className="block max-w-full truncate text-left text-lg font-semibold tracking-tight decoration-2 underline-offset-4 group-hover:underline"
                  style={{ textDecorationColor: cor }}
                >
                  {p.nome}
                </button>
                <span className="block truncate text-sm text-neutral-500">{p.categoria}</span>
              </span>
              <span className="hidden truncate font-mono text-xs text-neutral-500 md:block">{p.stack.filter((s) => s !== "—").join(" · ")}</span>
              <span className="hidden md:block">
                <Status status={p.status} />
              </span>
              <span
                className="grid h-8 w-8 place-items-center rounded-full border-2 border-tinta bg-white text-sm transition-transform"
                style={{ transform: tocando ? "rotate(45deg)" : undefined, background: tocando ? cor : undefined }}
                aria-hidden="true"
              >
                +
              </span>
            </div>
            {tocando && (
              <div className="mb-4 ml-3 mr-3 flex flex-col gap-3 rounded-xl border-2 border-tinta bg-white p-4 shadow-[4px_4px_0_0_var(--cor)] md:ml-[3.75rem]">
                <p className="max-w-2xl leading-relaxed text-neutral-700">{p.descricao}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="md:hidden">
                    <Status status={p.status} />
                  </span>
                  {p.stack
                    .filter((s) => s !== "—")
                    .map((s) => (
                      <span key={s} className="rounded-md bg-papel-2 px-2 py-0.5 font-mono text-xs">
                        {s}
                      </span>
                    ))}
                </div>
                {(p.site || p.repositorio) && (
                  <div className="flex flex-wrap gap-2">
                    {p.site && (
                      <Botao href={p.site} forte>
                        Acessar
                      </Botao>
                    )}
                    {p.repositorio && <Botao href={p.repositorio}>Ver código</Botao>}
                  </div>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ───────────── SOBRE ───────────── */

const LINHA_DO_TEMPO = [
  ["Gestão do NARA", "NARA · LEA", "2026 — hoje", "Coordenação e arquitetura dos squads: Mapa Social (2ª etapa), MesaSync, VETAUD e análise do ENAMED."],
  ["PIBITI/FAPEMA e o primeiro show", "LEA · MPMA", "2025 — 2026", "Bolsista no LEA, entrada no Mapa Social do Maranhão com o MPMA e cofundação do NARA."],
  ["Engenharia da Computação", "UEMA", "2024 — hoje", "Cálculo, arquitetura de computadores, estruturas de dados, algoritmos e sistemas embarcados."],
] as const;

const CREDITOS = [
  ["Vocal & guitarra", "Back-end · Java, Spring Boot, FastAPI"],
  ["Arranjos", "Front-end · Next.js, React, TypeScript"],
  ["Produção", "Dados · Python, Pandas, Streamlit"],
  ["Engenharia de som", "Hardware · ESP32, Arduino, C/C++"],
  ["Estúdio", "São Luís, Maranhão"],
];

export function Sobre({ album }: { album: Album }) {
  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
      {/* Polaroid + bio */}
      <div className="flex flex-col gap-8">
        <figure className="sobe relative mx-auto w-full max-w-md rotate-[-2deg] bg-white p-3 pb-12 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.45)]">
          <span className="fita absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[4deg]" />
          <div className="relative aspect-[4/3] overflow-hidden bg-neutral-200">
            <Image src="/eu/retrato.jpg" alt="Júlio César" fill sizes="(max-width: 1024px) 90vw, 440px" className="object-cover object-[50%_35%]" />
          </div>
          <figcaption className="absolute inset-x-0 bottom-3 text-center font-mono text-xs text-neutral-600">o artista, São Luís</figcaption>
          <span className="absolute -right-3 top-6 rotate-[6deg] rounded-md bg-amarelo px-2.5 py-1 font-mono text-[11px] font-bold shadow-[2px_2px_0_0_var(--color-tinta)]">
            aberto a estágio ✦
          </span>
        </figure>
        <p className="sobe text-lg leading-relaxed text-neutral-700" style={atraso(2)}>
          Estudante de Engenharia da Computação na UEMA e desenvolvedor <strong className="font-semibold text-tinta">full-stack</strong> com
          foco em back-end. Programo do mesmo jeito que escuto música: camada por camada. Do firmware em ESP32 que lê sensores em tempo
          real, passando por APIs em Spring Boot e FastAPI, até dashboards e pipelines de dados em produção. Cofundei e hoje faço a gestão
          do NARA, onde ajudei a estruturar o Mapa Social do Maranhão junto ao Ministério Público.
        </p>
      </div>

      <div>
        <Titulo detalhe="lado A">Trajetória</Titulo>
        <ol className="sobe flex flex-col gap-5" data-faixa>
          {LINHA_DO_TEMPO.map(([titulo, onde, quando, texto], i) => (
            <li key={titulo} className="grid grid-cols-[2.5rem_1fr] gap-x-4">
              <span
                className="grid h-10 w-10 place-items-center rounded-full border-2 border-tinta font-mono text-sm font-bold"
                style={{ background: i === 0 ? album.cor : "white", color: i === 0 ? album.tinta : undefined }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-lg font-semibold tracking-tight">{titulo}</p>
                  <span className="font-mono text-xs text-neutral-500">{quando}</span>
                </div>
                <p className="font-mono text-xs text-neutral-500">{onde}</p>
                <p className="mt-1.5 leading-relaxed text-neutral-700">{texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <Titulo detalhe="ficha técnica">Créditos</Titulo>
        <dl className="sobe grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
          {CREDITOS.map(([papel, quem]) => (
            <div key={papel} className="contents">
              <dt className="font-mono text-xs leading-6 text-neutral-500">{papel}</dt>
              <dd className="font-medium">{quem}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/* ───────────── PROJETOS ───────────── */

export function Projetos({ album }: { album: Album }) {
  return (
    <div>
      <Titulo detalhe={`${projetosPessoais.length} faixas · clique para abrir`}>Lado A</Titulo>
      <p className="sobe -mt-2 mb-4 max-w-2xl text-neutral-600">
        Repositórios públicos que escrevi fora do laboratório. Os projetos do NARA estão no álbum da banda.
      </p>
      <Tracklist projetos={projetosPessoais} cor={destaque(album)} />
    </div>
  );
}

/* ───────────── NARA ───────────── */

export function Nara({ album }: { album: Album }) {
  return (
    <div>
      <article className="sobe mb-4 grid gap-6 rounded-2xl border-[3px] border-tinta bg-white p-6 shadow-[6px_6px_0_0_var(--cor)] md:grid-cols-[auto_1fr] md:items-center">
        <span className="grid h-24 w-24 place-items-center rounded-full border-2 border-tinta bg-papel">
          <Image src="/nara-logo.png" alt="Logotipo do NARA" width={70} height={55} />
        </span>
        <div>
          <p className="text-xl font-bold tracking-tight">
            Transformamos dados públicos em decisões <span className="text-neutral-500">para o Maranhão.</span>
          </p>
          <p className="mt-2 leading-relaxed text-neutral-700">
            Núcleo de Análise e Recursos Analíticos · LEA · UEMA. Na banda, meu papel é{" "}
            <strong className="font-semibold text-tinta">pesquisador, desenvolvedor e gestor do grupo</strong> (coordenação e arquitetura).
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Botao href="https://site.nucleonara.tech" forte>
              site.nucleonara.tech
            </Botao>
            <Botao href="https://github.com/GRUPO-NARA">GitHub do NARA</Botao>
          </div>
        </div>
      </article>

      <Titulo detalhe={`${projetosNara.length} faixas`}>Lado A · plataformas</Titulo>
      <Tracklist projetos={projetosNara} cor={album.cor} />

      <Titulo detalhe={`${pesquisasNara.length} faixas`}>Lado B · pesquisas e ferramentas</Titulo>
      <Tracklist projetos={pesquisasNara} cor={album.cor} inicio={projetosNara.length + 1} />

      <Titulo detalhe={`${formacaoNara.length} faixas`}>Faixas bônus · formação</Titulo>
      <Tracklist projetos={formacaoNara} cor="#ffa62b" inicio={projetosNara.length + pesquisasNara.length + 1} />
    </div>
  );
}

/* ───────────── EQUIPAMENTO ───────────── */

const PEDAIS = [
  { nome: "Front-end", cor: "#f49ac1", itens: ["TypeScript", "React", "Next.js", "Tailwind", "Canvas 2D"] },
  { nome: "Back-end", cor: "#4a7bd0", itens: ["Java", "Spring Boot", "Python", "FastAPI", "Django"] },
  { nome: "Dados", cor: "#ffd23f", itens: ["Pandas", "PostgreSQL", "Streamlit", "Jupyter", "SQLite"] },
  { nome: "Desktop", cor: "#ffa62b", itens: ["Rust", "Tauri"] },
  { nome: "Hardware", cor: "#e5484d", itens: ["C/C++", "ESP32", "Arduino", "Sensores"] },
  { nome: "Redes & infra", cor: "#5bc27a", itens: ["Git", "OSPF", "VLAN", "Linux"] },
];

export function Equipamento() {
  return (
    <div>
      <Titulo detalhe="pedalboard">O que eu ligo no amplificador</Titulo>
      <p className="sobe -mt-2 mb-6 max-w-2xl text-neutral-600">
        Todo guitarrista tem o seu pedalboard. Estes são os pedais que eu ligo quando um projeto começa.
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-faixa>
        {PEDAIS.map((p, i) => (
          <article
            key={p.nome}
            className="sobe group relative flex flex-col gap-4 rounded-2xl border-[3px] border-tinta p-5 shadow-[6px_6px_0_0_var(--color-tinta)] transition-transform hover:-translate-y-1"
            style={{ ...atraso(i + 1), background: p.cor }}
          >
            <div className="flex items-center justify-between">
              {[0, 1, 2].map((k) => (
                <span key={k} className="relative grid h-11 w-11 place-items-center rounded-full border-2 border-tinta bg-tinta">
                  <span
                    className="absolute h-4 w-[3px] origin-bottom -translate-y-2 rounded-full bg-white transition-transform duration-500 group-hover:rotate-[100deg]"
                    style={{ rotate: `${-60 + k * 55}deg` }}
                  />
                </span>
              ))}
            </div>
            <h3 className="text-2xl font-bold tracking-tight">{p.nome}</h3>
            <ul className="flex flex-wrap gap-1.5">
              {p.itens.map((it) => (
                <li key={it} className="rounded-md bg-white/70 px-2 py-0.5 font-mono text-xs">
                  {it}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex items-center justify-between pt-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-tinta/70">pedal {String(i + 1).padStart(2, "0")}</span>
              <span className="h-10 w-16 rounded-lg border-2 border-tinta bg-[linear-gradient(180deg,#eee,#bbb)] shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]" />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ───────────── CONTATO ───────────── */

const CANAIS = [
  ["E-mail", "juliocesar2006n@hotmail.com", "mailto:juliocesar2006n@hotmail.com", "@"],
  ["GitHub", "github.com/juliocesarcosta-dev", "https://github.com/juliocesarcosta-dev", "</>"],
  ["LinkedIn", "in/juliocesarcosta-dev", "https://www.linkedin.com/in/juliocesarcosta-dev/", "in"],
  ["Instagram", "@littlejulc", "https://www.instagram.com/littlejulc/", "◎"],
];

const campo =
  "w-full rounded-lg border-2 border-tinta/15 bg-white px-3.5 py-2.5 text-sm text-tinta outline-none transition-colors placeholder:text-neutral-400 focus:border-tinta";

export function Contato({ album }: { album: Album }) {
  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr]">
      <div className="flex flex-col gap-4">
        <p className="sobe text-3xl font-bold leading-tight tracking-tight md:text-4xl" style={atraso(1)}>
          Tem uma vaga, um projeto ou uma ideia? <span className="text-neutral-500">Pede bis.</span>
        </p>
        <ul className="sobe mt-2 flex flex-col gap-3" style={atraso(2)} data-faixa>
          {CANAIS.map(([nome, valor, href, icone]) => (
            <li key={nome}>
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-xl border-2 border-tinta bg-white px-3 py-2.5 transition-transform hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_var(--cor)]"
              >
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border-2 border-tinta font-mono text-sm font-bold"
                  style={{ background: album.cor, color: album.tinta }}
                >
                  {icone}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{valor}</span>
                  <span className="block font-mono text-xs text-neutral-500">{nome}</span>
                </span>
                <span className="ml-auto text-neutral-400 group-hover:text-tinta" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Formulário em forma de ingresso */}
      <form
        action="https://formspree.io/f/meeyloak"
        method="POST"
        className="sobe relative grid self-start overflow-hidden rounded-2xl border-[3px] border-tinta bg-white shadow-[8px_8px_0_0_var(--color-tinta)] md:grid-cols-[1fr_110px]"
        style={atraso(2)}
      >
        <div className="flex flex-col gap-4 p-6 md:p-7">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: destaque(album) }}>
              Ingresso 
            </span>
            <span className="font-mono text-[11px] text-neutral-400">Nº 0001</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-neutral-600">
              Nome
              <input name="name" required placeholder="Maria Silva" className={campo} />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-neutral-600">
              E-mail
              <input name="email" type="email" required placeholder="maria@email.com" className={campo} />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-neutral-600">
            Assunto
            <select name="assunto" className={campo} defaultValue="Oportunidade de estágio">
              <option>Oportunidade de estágio</option>
              <option>Parceria com o NARA</option>
              <option>Projeto</option>
              <option>Só dizer oi</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-neutral-600">
            Mensagem
            <textarea name="message" required rows={4} placeholder="Conte um pouco sobre a ideia..." className={`${campo} resize-none`} />
          </label>
          <button
            type="submit"
            className="mt-1 w-fit rounded-full bg-tinta px-5 py-2.5 text-sm font-medium text-white shadow-[4px_4px_0_0_var(--color-rosa)] transition-transform hover:-translate-y-0.5"
          >
            Enviar mensagem →
          </button>
        </div>
        <div className="relative hidden flex-col items-center justify-center border-l-2 border-dashed border-tinta/30 p-4 md:flex" style={{ background: album.corApoio }}>
          <span className="rotate-90 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.3em]"></span>
        </div>
      </form>
    </div>
  );
}
