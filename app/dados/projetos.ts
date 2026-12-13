export type Status = "em-andamento" | "concluido" | "planejado" | "estudo";

export type Projeto = {
  nome: string;
  categoria: string;
  descricao: string;
  stack: string[];
  status: Status;
  repositorio?: string;
  site?: string;
};

export const ROTULO_STATUS: Record<Status, string> = {
  "em-andamento": "Em andamento",
  concluido: "Concluído",
  planejado: "Planejado",
  estudo: "Estudo",
};

const GH_NARA = "https://github.com/GRUPO-NARA";
const GH_EU = "https://github.com/juliocesarcosta-dev";

/** Plataformas desenvolvidas pelos squads do NARA (fonte: site.nucleonara.tech). */
export const projetosNara: Projeto[] = [
  {
    nome: "Mapa Social do Maranhão",
    categoria: "Dados públicos · MPMA",
    descricao:
      "Plataforma de código aberto que integra e visualiza indicadores sociais dos 217 municípios maranhenses, apoiando o Ministério Público na formulação de políticas públicas.",
    stack: ["Next.js", "Spring Boot", "FastAPI"],
    status: "em-andamento",
    site: "https://mapasocialma.nucleonara.tech/",
  },
  {
    nome: "NARA Lab",
    categoria: "Educação",
    descricao:
      "Simulações interativas em pixel art: personagens representam os componentes de um sistema e mostram, etapa por etapa, o que acontece no código, nos dados e no resultado.",
    stack: ["Next.js", "React", "Canvas 2D", "Java"],
    status: "em-andamento",
    repositorio: `${GH_NARA}/NARA_Lab`,
    site: "https://naralab.nucleonara.tech/",
  },
  {
    nome: "MesaSync",
    categoria: "Gestão",
    descricao:
      "Sistema de gestão para bares e restaurantes que junta vendas, estoque, insumos, fornecedores e financeiro em um só lugar, sem planilhas.",
    stack: ["Next.js", "Spring Boot", "FastAPI"],
    status: "em-andamento",
    site: "https://mesasync.nucleonara.tech",
  },
  {
    nome: "Finanças em Foco",
    categoria: "Educação financeira",
    descricao:
      "Portal de publicações, vídeos e pesquisa sobre finanças comportamentais, desenvolvido para um grupo de Administração da UFMA.",
    stack: ["Next.js", "FastAPI", "PostgreSQL"],
    status: "em-andamento",
    site: "https://financasemfoco.nucleonara.tech",
  },
  {
    nome: "VETAUD",
    categoria: "Auditoria",
    descricao:
      "Auditoria de bem-estar animal que conecta médicos veterinários auditores e frigoríficos, com acesso por CRMV e verificação facial.",
    stack: ["Next.js", "Spring Boot", "FastAPI"],
    status: "em-andamento",
  },
  {
    nome: "Plataforma CENFORP",
    categoria: "Educação",
    descricao:
      "Acompanhamento acadêmico do CENFORP: alunos e equipe acompanham atividades e resultados a partir de um cadastro.",
    stack: ["Next.js", "Django", "PostgreSQL"],
    status: "concluido",
  },
  {
    nome: "VizuData",
    categoria: "Inteligência artificial · MARANDU",
    descricao:
      "Transforma planilhas Excel e CSV em dashboards, análises automatizadas e insights em linguagem natural para quem não tem formação técnica.",
    stack: ["Python", "Next.js", "Pandas"],
    status: "planejado",
  },
];

/** Pesquisas, material de formação e repositórios públicos do NARA. */
export const pesquisasNara: Projeto[] = [
  {
    nome: "Feminicídio no Maranhão",
    categoria: "Pesquisa · Segurança pública",
    descricao:
      "Compara as bases oficiais (Sinesp, FBSP, MPMA, SIM/DataSUS) e cruza os casos com indicadores sociais e com a rede de proteção dos municípios.",
    stack: ["Python", "Pandas", "Next.js"],
    status: "em-andamento",
    repositorio: `${GH_NARA}/analise-de-dados-sobre-feminicidio`,
    site: "https://analise-de-dados-sobre-feminicidio.vercel.app/",
  },
  {
    nome: "Analfabetismo nos Municípios do Maranhão",
    categoria: "Pesquisa · 1991–2022 · Premiada na SEAD 2025",
    descricao:
      "Indicadores de analfabetismo da população com 15 anos ou mais, com dashboard interativo e aberto para comparar regiões.",
    stack: ["Python", "Pandas", "Streamlit"],
    status: "concluido",
    repositorio: `${GH_NARA}/analise-de-analfabetismo-dos-municipios-do-maranhao`,
    site: "https://alfabetizacaomaranhao.streamlit.app/",
  },
  {
    nome: "Análise do ENAMED",
    categoria: "Análise sob encomenda",
    descricao:
      "Tratamento dos questionários do estudante e contextual do Exame Nacional de Avaliação da Formação Médica, com dashboard interativo.",
    stack: ["Python", "Pandas", "Streamlit"],
    status: "concluido",
    repositorio: `${GH_NARA}/analise-ENAMED`,
    site: "https://enamednara.streamlit.app/",
  },
  {
    nome: "Análise de Perguntas em Tempo Real",
    categoria: "Ferramenta",
    descricao:
      "Aplicação web do NARA para coletar e analisar perguntas do público em tempo real durante apresentações e eventos.",
    stack: ["TypeScript", "Next.js"],
    status: "concluido",
    repositorio: `${GH_NARA}/analise-de-perguntas-em-tempo-real`,
    site: "https://analise-de-perguntas-em-tempo-real.vercel.app",
  },
  {
    nome: "Site do NARA",
    categoria: "Institucional",
    descricao:
      "Site do núcleo com projetos, pesquisas, formação e equipe. Todo o conteúdo vive no repositório, versionado.",
    stack: ["Next.js", "TypeScript", "Tailwind"],
    status: "em-andamento",
    repositorio: `${GH_NARA}/site-nara`,
    site: "https://site.nucleonara.tech",
  }
];

export const formacaoNara: Projeto[] = [
  {
    nome: "Minicurso de Python",
    categoria: "Minicurso",
    descricao: "Da lógica à orientação a objetos. Material de nivelamento de quem entra no grupo.",
    stack: ["Python", "POO", "Git"],
    status: "concluido",
    repositorio: `${GH_NARA}/minicurso-python`,
  },
  {
    nome: "Minicurso de Análise de Dados",
    categoria: "Minicurso",
    descricao: "NumPy, Pandas e um dashboard em Streamlit com os estabelecimentos de saúde do Maranhão.",
    stack: ["Pandas", "Seaborn", "Streamlit"],
    status: "concluido",
    repositorio: `${GH_NARA}/minicurso-de-analise-de-dados`,
  },
  {
    nome: "Template de Pesquisa",
    categoria: "Template",
    descricao: "Estrutura padrão das pesquisas: metodologia, dados, notebooks numerados, dashboard e artigo.",
    stack: ["Jupyter", "Streamlit"],
    status: "concluido",
    repositorio: `${GH_NARA}/template-pesquisa`,
  },
  {
    nome: "NARA Handbook",
    categoria: "Documentação",
    descricao: "Como o grupo se organiza: áreas, processo de trabalho, protocolo de pesquisa e infraestrutura.",
    stack: ["Processo", "Protocolo"],
    status: "em-andamento",
    repositorio: `${GH_NARA}/nara-handbook`,
    site: "https://handbook.nucleonara.tech",
  },
];

/** Repositórios públicos pessoais (github.com/CapJul). */
export const projetosPessoais: Projeto[] = [
  {
    nome: "Finanças Locais",
    categoria: "App desktop · Windows e Linux",
    descricao:
      "Finanças pessoais que rodam só na sua máquina, em SQLite. Responde quanto gastei no mês, quanto serão as próximas faturas e como uma compra nova muda essas faturas.",
    stack: ["Rust", "Tauri", "TypeScript", "SQLite"],
    status: "em-andamento",
    repositorio: `${GH_EU}/Financas-locais`,
    site: `${GH_EU}/Financas-locais/releases/latest`,
  },
  {
    nome: "SideBookCode",
    categoria: "Plataforma de estudo",
    descricao:
      "Leia livros de programação e pratique JavaScript ou Python no editor ao lado. PDFs pessoais ficam no IndexedDB do navegador, sem passar pelo servidor.",
    stack: ["Next.js", "Monaco", "Pyodide"],
    status: "concluido",
    repositorio: `${GH_EU}/SideBookCode`,
    site: "https://side-book-code.vercel.app",
  },
  {
    nome: "PontoEixo",
    categoria: "Software desktop",
    descricao:
      "Gestão para locadores: inquilinos, pontos comerciais e contratos num só lugar.",
    stack: ["Desktop"],
    status: "em-andamento",
    repositorio: `${GH_EU}/PontoEixo`,
  },
  {
    nome: "ComplexPolar",
    categoria: "Hardware + software",
    descricao:
      "Visualiza números complexos na forma polar com um sensor ultrassônico e LEDs que acendem conforme o vetor se aproxima do eixo imaginário.",
    stack: ["Arduino", "C++", "Python", "Matplotlib"],
    status: "concluido",
    repositorio: `${GH_EU}/ComplexPolar`,
  },
  {
    nome: "Estudo de Redes",
    categoria: "Cisco Packet Tracer",
    descricao:
      "Rede de um campus com quatro setores ligados por WAN: VLSM, OSPF, VLANs, EtherChannel (LACP), DHCP, DNS, HTTP e SSH.",
    stack: ["OSPF", "VLAN", "LACP", "VLSM"],
    status: "estudo",
    repositorio: `${GH_EU}/estudo-redes-subredes-ospf-etherchannel`,
  },
];
