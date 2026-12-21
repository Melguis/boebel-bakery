import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// O painel (CMS) pode gravar campos opcionais vazios como "" ou null: tratamos como "não informado".
const vazio = (v: unknown) => (v === '' || v === null ? undefined : v);
// Foto escolhida em "Recursos Globais" no painel vem com o caminho a partir da raiz do projeto.
const caminho = (v: unknown) =>
  typeof v === 'string' && v ? v.replace(/^\/src\/assets\//, '../../assets/') : undefined;
const preco = z.preprocess(vazio, z.number().nonnegative().optional());
const texto = z.preprocess(vazio, z.string().optional());
// Item recém-criado no painel ainda não tem posição: vai para o fim da fila.
const ordem = z.preprocess(vazio, z.number().default(9999));

const categorias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/categorias' }),
  schema: z.object({
    nome: z.string().min(1),
    // Nomes conhecidos em src/lib/cardapio.ts. Valor desconhecido usa o padrão, sem quebrar o build.
    desenho: texto,
    cor: texto,
    // false esconde a categoria e todos os produtos dela
    mostrar: z.boolean().default(true),
    ordem,
  }),
});

const produtos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/produtos' }),
  schema: ({ image }) =>
    z.object({
      exemplo: z.boolean().default(false),
      nome: z.string().min(1),
      // Nome do arquivo da categoria, sem ".md" (ex.: "bolos-alcoolicos")
      categoria: texto,
      descricao: texto,
      preco,
      // Quando há tamanhos, eles aparecem no lugar de "preco".
      tamanhos: z.preprocess((v) => v || [], z.array(z.object({ nome: z.string(), preco }))),
      aPartirDe: z.boolean().default(false),
      unidade: texto,
      foto: z.preprocess(caminho, image().optional()),
      // Fotos extras: aparecem ao ampliar e na galeria
      fotos: z.preprocess((v) => v || [], z.array(z.preprocess(caminho, image()))),
      disponivel: z.boolean().default(true),
      // false tira o produto do site sem apagar o cadastro
      mostrar: z.boolean().default(true),
      ordem,
    }),
});

// Fotos avulsas da página /galeria (as dos produtos entram sozinhas)
const galeria = defineCollection({
  loader: glob({ pattern: 'fotos.json', base: './src/content/galeria' }),
  schema: ({ image }) =>
    z.object({
      fotos: z.preprocess((v) => v || [], z.array(z.object({ foto: z.preprocess(caminho, image()), legenda: texto }))),
    }),
});

export const collections = { categorias, produtos, galeria };
