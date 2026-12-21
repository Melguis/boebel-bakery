import { getCollection, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import site from '../data/site.json';
import { linkWhatsApp, precoFormatado } from './util';

export type Categoria = CollectionEntry<'categorias'>;
export type Produto = CollectionEntry<'produtos'> & { categoria: Categoria };

/** Desenho no topo da página da categoria. As opções do painel ficam em public/admin/config.yml. */
const DESENHOS: Record<string, { src: string; w: number }> = {
  'bolo-de-festa': { src: '/marca/adesivos/bolo-de-festa.svg', w: 92 },
  cookies: { src: '/marca/adesivos/cookies.svg', w: 92 },
  'pao-artesanal': { src: '/marca/adesivos/pao-artesanal.svg', w: 92 },
  'gatinho-ameixa': { src: '/marca/gatinho/gatinho-ameixa.svg', w: 72 },
  'gatinho-morango': { src: '/marca/gatinho/gatinho-morango.svg', w: 72 },
  'gatinho-cacau': { src: '/marca/gatinho/gatinho-cacau.svg', w: 72 },
  'gatinho-chantilly': { src: '/marca/gatinho/gatinho-chantilly.svg', w: 72 },
  'gatinho-lavanda': { src: '/marca/gatinho/gatinho-lavanda.svg', w: 72 },
};

export const desenhoDe = (c: Categoria) =>
  c.data.desenho === 'nenhum' ? undefined : (DESENHOS[c.data.desenho ?? ''] ?? DESENHOS['gatinho-morango']);

/** Categorias e produtos que aparecem no site, já na ordem escolhida no painel. */
export async function carregarCardapio() {
  const emOrdem = (a: Categoria | Produto, b: Categoria | Produto) =>
    a.data.ordem - b.data.ordem || a.data.nome.localeCompare(b.data.nome, 'pt-BR');

  const todas = (await getCollection('categorias')).sort(emOrdem);
  const produtos: Produto[] = [];
  for (const p of await getCollection('produtos', (p) => p.data.mostrar)) {
    const categoria = todas.find((c) => c.id === p.data.categoria || c.data.nome === p.data.categoria);
    if (!categoria) console.warn(`[cardápio] "${p.data.nome}" ficou fora do site: categoria "${p.data.categoria}" não existe.`);
    else if (categoria.data.mostrar) produtos.push({ ...p, categoria });
  }
  produtos.sort(emOrdem);
  const categorias = todas.filter((c) => produtos.some((p) => p.categoria.id === c.id));
  return { categorias, produtos };
}

/** Linhas de preço de um produto: uma por tamanho, ou uma só. */
export function linhasDePreco({ data }: Produto): string[] {
  if (!data.disponivel) return ['Indisponível no momento'];
  if (data.tamanhos.length > 0) return data.tamanhos.map((t) => `${t.nome}: ${precoFormatado(t.preco)}`);
  return [precoFormatado(data.preco, data.aPartirDe, data.unidade)];
}

export function linkPedido({ data }: Produto): string {
  const tamanhos = data.tamanhos.map((t) => t.nome).join(' ou ');
  return linkWhatsApp(
    site.whatsapp,
    `${site.mensagemPedido}: ${data.nome}.\n${tamanhos ? `Tamanho (${tamanhos}): \n` : ''}Data desejada: \nEntrega ou retirada: `,
  );
}

export const fotosDe = ({ data }: Produto): ImageMetadata[] => [...(data.foto ? [data.foto] : []), ...data.fotos];

/** O que a janela de ampliar precisa saber de cada foto. */
export type FotoAmpliada = {
  /** Identifica o grupo (produto). O botão que abre usa este valor em data-ampliar. */
  id: string;
  src: string;
  largura: number;
  altura: number;
  nome?: string;
  descricao?: string;
  precos?: string[];
  pedido?: string;
};

export async function ampliar(foto: ImageMetadata, resto: Omit<FotoAmpliada, 'src' | 'largura' | 'altura'>): Promise<FotoAmpliada> {
  // Até 1600 px de largura, sem nunca esticar uma foto menor que isso.
  const largura = Math.min(1600, foto.width);
  const img = await getImage({ src: foto, width: largura, format: 'webp', quality: 82 });
  return { src: img.src, largura, altura: Math.round((largura * foto.height) / foto.width), ...resto };
}

export const ampliarProduto = (p: Produto): Promise<FotoAmpliada[]> =>
  Promise.all(
    fotosDe(p).map((f) =>
      ampliar(f, {
        id: p.id,
        nome: p.data.nome,
        descricao: p.data.descricao,
        precos: linhasDePreco(p),
        pedido: p.data.disponivel ? linkPedido(p) : undefined,
      }),
    ),
  );
