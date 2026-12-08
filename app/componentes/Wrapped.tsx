"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

type Dados = {
  usuario: string;
  desde: string | null;
  repositorios: number;
  seguidores: number;
  estrelas: number;
  noGithubDesde: string;
  linguagens: { nome: string; porcentagem: number }[];
  topRepos: { nome: string; pontos: number; url: string }[];
  horas: number[];
  dias: number[];
  pushes: number;
  pullRequests: number;
  eventos: number;
};

const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const CORES = ["#ffd23f", "#f49ac1", "#5bc27a", "#4a7bd0", "#ffa62b", "#e5484d"];

function persona(hora: number) {
  if (hora < 6) return "Dev da madrugada";
  if (hora < 12) return "Dev matinal";
  if (hora < 18) return "Dev da tarde";
  return "Dev da noite";
}

const atraso = (n: number) => ({ "--atraso": n }) as CSSProperties;

function Cartao({ children, cor, indice, className = "" }: { children: ReactNode; cor: string; indice: number; className?: string }) {
  return (
    <article
      className={`sobe relative flex flex-col gap-4 overflow-hidden rounded-3xl border-[3px] border-tinta p-6 text-tinta shadow-[6px_6px_0_0_var(--color-tinta)] md:p-7 ${className}`}
      style={{ ...atraso(indice), background: cor }}
    >
      {children}
    </article>
  );
}

function Rotulo({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-tinta/70">{children}</span>;
}

export default function Wrapped() {
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    fetch("/api/wrapped")
      .then(async (r) => {
        const corpo = await r.json();
        if (!r.ok) throw new Error(corpo.erro ?? "Falha ao carregar");
        return corpo as Dados;
      })
      .then((d) => vivo && setDados(d))
      .catch((e: Error) => vivo && setErro(e.message));
    return () => {
      vivo = false;
    };
  }, []);

  if (erro) {
    return (
      <div className="sobe rounded-2xl rounded-2xl border-2 border-dashed border-tinta/30 bg-white p-8 text-center">
        <p className="text-lg font-semibold">O disco arranhou.</p>
        <p className="mt-2 text-neutral-600">Não foi possível falar com o GitHub agora ({erro}). Tente de novo em alguns minutos.</p>
        <a href="https://github.com/CapJul" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-full bg-tinta px-4 py-2 text-sm text-white">
          Ver o perfil no GitHub ↗
        </a>
      </div>
    );
  }

  if (!dados) {
    return (
      <div className="flex items-center gap-3 py-16 text-neutral-500" role="status">
        <span className="eq flex h-5 items-end gap-[3px]" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-full w-1 rounded-full bg-[#3f86c6]" />
          ))}
        </span>
        Contando as mais tocadas...
      </div>
    );
  }

  const picoHora = dados.horas.indexOf(Math.max(...dados.horas));
  const picoDia = dados.dias.indexOf(Math.max(...dados.dias));
  const maxHora = Math.max(1, ...dados.horas);
  const maxDia = Math.max(1, ...dados.dias);
  const [topRepo, ...outrosRepos] = dados.topRepos;
  const [topLing, ...outrasLings] = dados.linguagens;
  const desde = dados.desde ? new Date(dados.desde).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) : null;
  const anoGithub = new Date(dados.noGithubDesde).getFullYear();

  return (
    <div className="flex flex-col gap-6">
      <p className="sobe max-w-2xl text-lg leading-relaxed text-neutral-700">
        Uma retrospectiva no estilo das plataformas de música, feita com os dados públicos do meu GitHub. Atualiza sozinha a cada
        seis horas.
      </p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Abertura */}
        <Cartao cor="linear-gradient(160deg,#3f86c6,#1b3f66)" indice={1} className="text-white! lg:row-span-3">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">Seu ano em código</span>
          <p className="text-[clamp(2.6rem,5vw,4.2rem)] font-bold leading-[0.9] tracking-[-0.04em]">
            {dados.eventos}
            <span className="block text-2xl font-semibold tracking-tight text-[#f6b3c4]">faixas públicas tocadas</span>
          </p>
          <p className="text-white/80">
            Pushes, pull requests e issues {desde ? `desde ${desde}` : "recentes"}. No GitHub desde {anoGithub}.
          </p>
          <dl className="mt-auto grid grid-cols-3 gap-3 border-t-2 border-white/20 pt-4">
            {[
              [dados.repositorios, "repositórios"],
              [dados.pushes, "pushes"],
              [dados.pullRequests, "pull requests"],
            ].map(([n, r]) => (
              <div key={r}>
                <dt className="text-3xl font-bold tracking-tight">{n}</dt>
                <dd className="text-xs text-white/70">{r}</dd>
              </div>
            ))}
          </dl>
        </Cartao>

        {/* Linguagens = artistas */}
        <Cartao cor="#ffd23f" indice={2}>
          <Rotulo>Artista mais ouvido</Rotulo>
          {topLing && (
            <p className="text-4xl font-bold tracking-tight">
              {topLing.nome}
              <span className="ml-2 text-xl font-semibold text-tinta/60">{topLing.porcentagem}%</span>
            </p>
          )}
          <ol className="flex flex-col gap-2">
            {outrasLings.map((l, i) => (
              <li key={l.nome} className="grid grid-cols-[1.4rem_6rem_1fr_3rem] items-center gap-2 text-sm">
                <span className="font-mono text-tinta/50">{i + 2}</span>
                <span className="truncate font-medium">{l.nome}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-tinta/10">
                  <span className="block h-full rounded-full bg-tinta" style={{ width: `${Math.max(3, (l.porcentagem / (topLing?.porcentagem || 1)) * 100)}%` }} />
                </span>
                <span className="text-right font-mono text-xs">{l.porcentagem}%</span>
              </li>
            ))}
          </ol>
        </Cartao>

        {/* Repositório = música */}
        <Cartao cor="#f49ac1" indice={3}>
          <Rotulo>Música mais tocada</Rotulo>
          {topRepo ? (
            <a href={topRepo.url} target="_blank" rel="noopener noreferrer" className="group">
              <p className="text-3xl font-bold leading-tight tracking-tight group-hover:underline">{topRepo.nome.split("/")[1]}</p>
              <p className="font-mono text-xs text-tinta/60">{topRepo.nome.split("/")[0]} ↗</p>
            </a>
          ) : (
            <p className="text-neutral-700">Sem atividade pública recente.</p>
          )}
          <ol className="flex flex-col gap-1.5 border-t-2 border-tinta/15 pt-3 text-sm">
            {outrosRepos.map((r, i) => (
              <li key={r.nome} className="flex items-center gap-2">
                <span className="w-5 font-mono text-tinta/50">{i + 2}</span>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="truncate font-medium hover:underline">
                  {r.nome.split("/")[1]}
                </a>
                <span className="ml-auto truncate font-mono text-[11px] text-tinta/50">{r.nome.split("/")[0]}</span>
              </li>
            ))}
          </ol>
        </Cartao>

        {/* Horário */}
        <Cartao cor="#5bc27a" indice={4} className="md:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <Rotulo>Horário de pico</Rotulo>
              <p className="mt-1 text-4xl font-bold tracking-tight">{persona(picoHora)}</p>
            </div>
            <p className="font-mono text-sm">
              pico às <strong>{String(picoHora).padStart(2, "0")}h</strong> · horário de São Luís
            </p>
          </div>
          <div className="flex h-28 items-end gap-[3px]" aria-label="Atividade por hora do dia">
            {dados.horas.map((n, h) => (
              <div key={h} className="flex h-full flex-1 flex-col justify-end" title={`${h}h: ${n}`}>
                <div className={`rounded-t-sm ${h === picoHora ? "bg-tinta" : "bg-tinta/25"}`} style={{ height: `${Math.max(3, (n / maxHora) * 100)}%` }} />
              </div>
            ))}
          </div>
          <div className="flex justify-between font-mono text-[10px] text-tinta/60">
            <span>00h</span>
            <span>06h</span>
            <span>12h</span>
            <span>18h</span>
            <span>23h</span>
          </div>
        </Cartao>

        {/* Dia */}
        <Cartao cor="#ffffff" indice={5} className="md:col-span-2">
          <Rotulo>Dia favorito para gravar</Rotulo>
          <p className="text-4xl font-bold capitalize tracking-tight">{DIAS[picoDia]}</p>
          <div className="mt-auto flex flex-col gap-1.5">
            {dados.dias.map((n, d) => (
              <div key={d} className="grid grid-cols-[4.5rem_1fr] items-center gap-2 text-xs">
                <span className="capitalize text-neutral-600">{DIAS[d]}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-tinta/10">
                  <span className="block h-full rounded-full" style={{ width: `${(n / maxDia) * 100}%`, background: CORES[d % CORES.length] }} />
                </span>
              </div>
            ))}
          </div>
        </Cartao>
      </div>

      <p className="sobe font-mono text-xs text-neutral-500" style={atraso(7)}>
        Fonte: API pública do GitHub (@{dados.usuario}). Linguagens somadas por bytes de código nos repositórios próprios; atividade
        recente limitada ao que o GitHub guarda publicamente.
      </p>
    </div>
  );
}
