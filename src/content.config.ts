import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// O painel (CMS) pode gravar campos opcionais vazios como "" — tratamos como "não informado".
const vazio = (v: unknown) => (v === '' || v === null ? undefined : v);

const produtos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/produtos' }),
  schema: ({ image }) =>
    z.object({
      exemplo: z.boolean().default(false),
      nome: z.string().min(1),
      categoria: z.enum(['Bolos', 'Bolos alcoólicos', 'Doces', 'Cookies', 'Pães']),
      descricao: z.preprocess(vazio, z.string().optional()),
      preco: z.preprocess(vazio, z.number().nonnegative().optional()),
      // Só para bolos com dois tamanhos: "preco" vale para 10 fatias e este para 20.
      precoGrande: z.preprocess(vazio, z.number().nonnegative().optional()),
      aPartirDe: z.boolean().default(false),
      unidade: z.preprocess(vazio, z.string().optional()),
      foto: z.preprocess(vazio, image().optional()),
      disponivel: z.boolean().default(true),
      // false tira o produto do site sem apagar o cadastro
      mostrar: z.boolean().default(true),
      ordem: z.number().default(100),
    }),
});

export const collections = { produtos };
