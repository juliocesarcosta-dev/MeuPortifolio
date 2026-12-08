/**
 * Cada seção do portfólio é um álbum.
 *
 * Para usar a capa de um álbum de verdade:
 *   1. salve a imagem em public/albuns/ (ex.: public/albuns/projetos.jpg, quadrada);
 *   2. preencha `capa`, `album` e `artista` da seção abaixo.
 * Enquanto `capa` estiver vazia, o site desenha uma capa própria com as cores da seção.
 */

export type SecaoId = "sobre" | "projetos" | "nara" | "equipamento" | "wrapped" | "contato";

export type Album = {
  id: SecaoId;
  /** Nome da seção no portfólio. */
  secao: string;
  /** Frase curta que aparece embaixo do disco na estante. */
  chamada: string;
  /** Álbum escolhido para a seção. */
  album: string;
  artista: string;
  ano?: string;
  /** Caminho da capa em /public (ex.: "/albuns/sobre.jpg"). Vazio = capa desenhada. */
  capa?: string;
  /** Por que esse disco representa a seção (aparece no cabeçalho). */
  porque?: string;
  /** Cor principal e de apoio da seção. */
  cor: string;
  corApoio: string;
  /** Cor do texto sobre a cor principal. */
  tinta: string;
};

export const ALBUNS: Album[] = [
  {
    id: "sobre",
    secao: "Sobre",
    chamada: "Quem toca",
    album: "The Wall",
    artista: "Pink Floyd",
    ano: "1979",
    capa: "/albuns/the-wall.webp",
    porque: "Tijolo por tijolo: é assim que eu construo as coisas.",
    cor: "#d7261e",
    corApoio: "#f8d6d2",
    tinta: "#ffffff",
  },
  {
    id: "projetos",
    secao: "Projetos",
    chamada: "Lado A: pessoais",
    album: "Crazy World",
    artista: "Scorpions",
    ano: "1990",
    capa: "/albuns/crazy-world.png",
    porque: "Cada projeto pessoal é uma porta que eu resolvi abrir.",
    cor: "#a9abaf",
    corApoio: "#e6e7e9",
    tinta: "#1d1a1f",
  },
  {
    id: "nara",
    secao: "NARA",
    chamada: "Com a banda",
    album: "Ten",
    artista: "Pearl Jam",
    ano: "1991",
    capa: "/albuns/ten.png",
    porque: "Mãos pra cima, todo mundo junto: é assim que o NARA toca.",
    cor: "#c2185b",
    corApoio: "#f8cfe0",
    tinta: "#ffffff",
  },
  {
    id: "equipamento",
    secao: "Equipamento",
    chamada: "Pedais e stack",
    album: "Sound Elixir",
    artista: "Nazareth",
    ano: "1983",
    capa: "/albuns/sound-elixir.png",
    porque: "As garrafas que eu misturo para um projeto funcionar.",
    cor: "#e39b2d",
    corApoio: "#fbe3b8",
    tinta: "#1d1a1f",
  },
  {
    id: "wrapped",
    secao: "Wrapped",
    chamada: "Mais tocadas",
    album: "Brothers in Arms",
    artista: "Dire Straits",
    ano: "1985",
    capa: "/albuns/brothers-in-arms.png",
    porque: "“A full digital recording”: os números do meu código, como se fossem as músicas que eu mais ouvi.",
    cor: "#3f86c6",
    corApoio: "#f6b3c4",
    tinta: "#ffffff",
  },
  {
    id: "contato",
    secao: "Contato",
    chamada: "Bilheteria",
    album: "Use Your Illusion II",
    artista: "Guns N' Roses",
    ano: "1991",
    capa: "/albuns/use-your-illusion-ii.png",
    porque: "O último disco da estante. A deixa para você chamar.",
    cor: "#1f9bd8",
    corApoio: "#d9d0f7",
    tinta: "#ffffff",
  },
];
