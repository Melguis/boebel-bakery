import type { CollectionEntry } from 'astro:content';

export type Produto = CollectionEntry<'produtos'>;

export type Grupo = { categoria: string; itens: Produto[]; continuacao: boolean };

export type Pagina =
  | { tipo: 'capa'; ordem: number }
  | { tipo: 'guarda'; ordem: number; gato?: boolean }
  | { tipo: 'itens'; ordem: number; grupos: Grupo[]; num: number; total: number; primeiro: number; ultimo: number }
  | { tipo: 'fim'; ordem: number };

/** Uma folha tem frente (página da direita) e, no livro aberto, verso (página da esquerda). */
export type Folha = { frente: Pagina; verso?: Pagina };

/** Itens por página: 3 no livro aberto (telas largas) e 2 no celular, onde a página é mais estreita. */
export const POR_PAGINA_DUPLO = 3;
export const POR_PAGINA_SIMPLES = 2;

/** Ordem das páginas que não são de itens. O "final" sempre vem depois de qualquer página de itens. */
const ORDEM_FIM = 999999;

/**
 * Os produtos seguem em fila (categoria por categoria) e enchem cada página até o limite.
 * Quando uma categoria começa no meio da página, ela ganha o próprio título ali mesmo.
 */
function paginar(fila: Produto[], porPagina: number): Pagina[] {
  const blocos: { grupos: Grupo[]; primeiro: number; ultimo: number }[] = [];
  // Divide por igual: 16 itens com limite 3 viram 3,3,3,3,2,2 em vez de terminar numa página com 1 item só.
  const paginas = Math.ceil(fila.length / porPagina);
  const base = paginas ? Math.floor(fila.length / paginas) : 0;
  const sobra = paginas ? fila.length % paginas : 0;
  let i = 0;
  for (let k = 0; k < paginas; k++) {
    const tamanho = base + (k < sobra ? 1 : 0);
    const grupos: Grupo[] = [];
    fila.slice(i, i + tamanho).forEach((p, j) => {
      const ultimo = grupos[grupos.length - 1];
      if (ultimo && ultimo.categoria === p.data.categoria) ultimo.itens.push(p);
      else {
        // continua da página anterior se o item logo antes (na fila) é da mesma categoria
        const continuacao = j === 0 && i > 0 && fila[i - 1].data.categoria === p.data.categoria;
        grupos.push({ categoria: p.data.categoria, itens: [p], continuacao });
      }
    });
    blocos.push({ grupos, primeiro: i, ultimo: i + tamanho - 1 });
    i += tamanho;
  }
  const total = blocos.length;
  return blocos.map((b, i) => ({ tipo: 'itens', ordem: i, num: i + 1, total, ...b }));
}

export function montarLivro(produtos: Produto[], categorias: readonly string[]) {
  const fila = categorias.flatMap((c) => produtos.filter((p) => p.data.categoria === c));
  const capa: Pagina = { tipo: 'capa', ordem: -2 };
  const fim: Pagina = { tipo: 'fim', ordem: ORDEM_FIM };

  // Livro aberto (duas páginas): capa, guarda, itens, final. Precisa de número par de páginas.
  const itensDuplo = paginar(fila, POR_PAGINA_DUPLO);
  const duplo: Pagina[] = [capa, { tipo: 'guarda', ordem: -1, gato: true }, ...itensDuplo, fim];
  const precisaCompletar = duplo.length % 2 === 1;
  if (precisaCompletar) duplo.push({ tipo: 'guarda', ordem: ORDEM_FIM + 1 });

  const folhasDuplo: Folha[] = [];
  for (let i = 0; i < duplo.length; i += 2) folhasDuplo.push({ frente: duplo[i], verso: duplo[i + 1] });

  // Celular (uma página por vez): cada página é uma folha.
  const itensSimples = paginar(fila, POR_PAGINA_SIMPLES);
  const folhasSimples: Folha[] = [capa, ...itensSimples, fim].map((p) => ({ frente: p }));

  return {
    totalDuplo: itensDuplo.length,
    totalSimples: itensSimples.length,
    folhasDuplo,
    folhasSimples,
    // Quantas folhas podem ficar viradas. Se completamos com uma guarda, a última folha não vira.
    maxDuplo: precisaCompletar ? folhasDuplo.length - 1 : folhasDuplo.length,
    maxSimples: folhasSimples.length - 1,
  };
}
