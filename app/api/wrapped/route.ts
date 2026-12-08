/**
 * "Wrapped" do GitHub: junta dados públicos do perfil e devolve um resumo
 * no formato de retrospectiva musical. Cache de 6 horas no servidor para
 * não estourar o limite de 60 requisições/hora da API sem token.
 * Opcional: defina GITHUB_TOKEN no ambiente para ter limite maior.
 */

export const revalidate = 21600;

const USUARIO = "juliocesarcosta-dev";
const FUSO = "America/Fortaleza"; // São Luís, UTC-3
const SEIS_HORAS = 21600;

type Repo = { name: string; full_name: string; fork: boolean; stargazers_count: number; html_url: string; description: string | null; language: string | null };
type Evento = { type: string; created_at: string; repo: { name: string } };

async function gh<T>(caminho: string): Promise<T> {
  const r = await fetch(`https://api.github.com${caminho}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "portfolio-wrapped",
      ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
    },
    next: { revalidate: SEIS_HORAS },
  });
  if (!r.ok) throw new Error(`GitHub respondeu ${r.status} em ${caminho}`);
  return r.json() as Promise<T>;
}

const PESO_EVENTO: Record<string, number> = { PushEvent: 3, PullRequestEvent: 2, IssuesEvent: 1, CreateEvent: 1 };

export async function GET() {
  try {
    const [perfil, repos, eventos] = await Promise.all([
      gh<{ public_repos: number; followers: number; created_at: string }>(`/users/${USUARIO}`),
      gh<Repo[]>(`/users/${USUARIO}/repos?per_page=100&type=owner&sort=pushed`),
      gh<Evento[]>(`/users/${USUARIO}/events/public?per_page=100`),
    ]);

    const proprios = repos.filter((r) => !r.fork && r.name !== USUARIO);

    // Linguagens: soma de bytes de todos os repositórios próprios
    const porRepo = await Promise.all(proprios.map((r) => gh<Record<string, number>>(`/repos/${r.full_name}/languages`).catch(() => ({}))));
    const bytes: Record<string, number> = {};
    for (const mapa of porRepo) for (const [ling, n] of Object.entries(mapa)) bytes[ling] = (bytes[ling] ?? 0) + n;
    const totalBytes = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
    const linguagens = Object.entries(bytes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([nome, n]) => ({ nome, porcentagem: Math.round((n / totalBytes) * 1000) / 10 }));

    // Atividade pública recente (o GitHub guarda ~90 dias)
    const horaDe = new Intl.DateTimeFormat("en-US", { timeZone: FUSO, hour: "numeric", hourCycle: "h23" });
    const diaDe = new Intl.DateTimeFormat("en-US", { timeZone: FUSO, weekday: "short" });
    const DIAS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const horas = Array<number>(24).fill(0);
    const dias = Array<number>(7).fill(0);
    const porRepoAtividade: Record<string, number> = {};
    let pushes = 0;
    let pullRequests = 0;

    for (const e of eventos) {
      const peso = PESO_EVENTO[e.type];
      if (!peso) continue;
      const data = new Date(e.created_at);
      horas[Number(horaDe.format(data)) % 24] += 1;
      dias[DIAS.indexOf(diaDe.format(data))] += 1;
      porRepoAtividade[e.repo.name] = (porRepoAtividade[e.repo.name] ?? 0) + peso;
      if (e.type === "PushEvent") pushes += 1;
      if (e.type === "PullRequestEvent") pullRequests += 1;
    }

    const topRepos = Object.entries(porRepoAtividade)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([nome, pontos]) => ({ nome, pontos, url: `https://github.com/${nome}` }));

    const primeiro = eventos.at(-1)?.created_at;

    return Response.json({
      usuario: USUARIO,
      geradoEm: new Date().toISOString(),
      desde: primeiro ?? null,
      repositorios: perfil.public_repos,
      seguidores: perfil.followers,
      estrelas: proprios.reduce((s, r) => s + r.stargazers_count, 0),
      noGithubDesde: perfil.created_at,
      linguagens,
      topRepos,
      horas,
      dias, // domingo = 0
      pushes,
      pullRequests,
      eventos: eventos.length,
    });
  } catch (erro) {
    return Response.json({ erro: erro instanceof Error ? erro.message : "Falha ao consultar o GitHub" }, { status: 502 });
  }
}
