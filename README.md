# Boebel Bakery: site

Vitrine e cardápio da Boebel Bakery. Os pedidos saem por WhatsApp. Site estático em Astro, com painel de edição (Sveltia CMS) para a Bruna atualizar produtos, preços e fotos sozinha.

## Rodar

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera ./dist
```

Node 22 ou mais novo.

## Onde fica cada coisa

| O quê | Onde |
| --- | --- |
| Produtos do cardápio (um arquivo por produto) | `src/content/produtos/*.md` |
| Categorias do cardápio (um arquivo por categoria) | `src/content/categorias/*.md` |
| Fotos avulsas da galeria | `src/content/galeria/fotos.json` |
| WhatsApp, Instagram, textos de entrega e retirada | `src/data/site.json` |
| Títulos e textos das seções | `src/data/textos.json` (trecho entre `*asteriscos*` sai na letra de destaque) |
| Cores, tamanhos, botões, animações | `src/styles/global.css` |
| Seções da página | `src/components/` |
| Logos, gatinhos, adesivos, coração, brilho, estampa | `public/marca/` |
| Painel da Bruna | `public/admin/` (`config.yml` define os campos) |

As cores e fontes seguem o manual (Inter e Newsreader SemiBold Itálico, instaladas pelo npm, sem depender do Google Fonts).

## Como o cardápio-livro funciona

O cardápio é um livro: capa, páginas por categoria e uma página final com o botão de WhatsApp. Em telas largas ele abre em duas páginas; no tablet e no celular mostra uma página por vez. Troca de página com os botões, as setas do teclado, o dedo (deslizar) ou as abas de categoria.

- Os produtos seguem em fila, na ordem das categorias e dos produtos definida no painel, e as páginas são divididas por igual: até 4 itens por página no desktop e no tablet e até 2 no celular. Quando uma categoria começa no meio da página, ela ganha o próprio título ali. Categoria sem produto não aparece. Produto com "Mostrar no site" desligado no painel também não, mas o cadastro continua salvo. Para mudar os limites: `POR_PAGINA_DUPLO`, `POR_PAGINA_TABLET` e `POR_PAGINA_SIMPLES` em `src/lib/livro.ts`.
- A Bruna não precisa fazer nada: ao salvar um produto no painel, o livro se reorganiza sozinho no próximo build.
- O código fica em `src/components/Cardapio.astro` (livro e animação), `src/components/PaginaLivro.astro` (aparência de cada página) e `src/lib/livro.ts` (divisão em páginas).
- Sem JavaScript as páginas aparecem uma embaixo da outra. Com "reduzir movimento" ativado no sistema, a página troca sem animação.

## Categorias, galeria e ampliar foto

- **Categorias** são criadas, renomeadas, ordenadas, escondidas e excluídas no painel. O produto guarda o nome do arquivo da categoria (ex.: `bolos-alcoolicos`), então renomear não quebra nada. O painel não deixa excluir uma categoria que ainda tem produtos e mostra quais são. Se mesmo assim um produto apontar para uma categoria que não existe, ele fica fora do site e o build mostra um aviso.
- **Galeria** (`/galeria`): junta sozinha a foto principal e as "Mais fotos" de cada produto visível, por categoria, e depois as fotos avulsas. Produto sem foto não entra.
- **Ampliar foto:** `src/components/Ampliar.astro`, usado no cardápio e na galeria. Qualquer botão com `data-ampliar="id"` abre a janela.
- **Desenhos e cores das categorias:** as opções ficam em `public/admin/config.yml`; os desenhos em `src/lib/cardapio.ts` e as cores em `src/components/Placeholder.astro`.
- O painel reduz as fotos para até 2048 px e converte para WebP antes de enviar.

## Antes de publicar (pendências)

- [ ] **WhatsApp:** `src/data/site.json` guarda `556199619642`, que é o número como foi passado (`+55 61 9961-9642`, só 8 dígitos depois do DDD). Celular de Brasília costuma ter 9 dígitos. Confirmar se falta um 9 (ex.: `5561999619642`) e testar o link.
- [ ] **Produtos de exemplo:** os 8 itens, descrições e preços são inventados e aparecem com a etiqueta "exemplo". Trocar pelos reais (ou apagar os arquivos).
- [ ] **Fotos:** sem foto, cada produto mostra um desenho da marca. Adicionar fotos reais.
- [ ] **Taxa de entrega e prazos:** textos genéricos em `site.json`. Falta definir.
- [ ] **Retirada:** o site cita só o Condomínio Mansões Entrelagos e diz que o endereço completo é enviado ao confirmar o pedido. Confirmar se a Bruna quer assim.
- [ ] **Texto "Um nome de família":** adaptado da apresentação do designer. Pedir aprovação da Bruna.
- [ ] **Endereço do site:** trocar `site` em `astro.config.mjs` e `site_url` em `public/admin/config.yml`.
- [ ] **Login do painel:** ver abaixo.

## Publicar no Cloudflare Pages (grátis)

1. Subir o projeto para um repositório no GitHub.
2. No Cloudflare: Workers & Pages, criar projeto a partir do Git.
3. Comando de build `npm run build`, pasta de saída `dist`, Node 22.
4. O endereço inicial será `algo.pages.dev`. Domínio `.com.br` depois (Registro.br, em nome do CPF ou CNPJ da titular).

## Login do painel (ainda não configurado)

O painel abre em `/admin` e grava no GitHub. Falta definir como a Bruna entra:

1. Trocar `repo` em `public/admin/config.yml` pelo repositório real.
2. Escolher o método de login. O caminho usual é um aplicativo OAuth do GitHub mais um pequeno serviço de autenticação (por exemplo, um Cloudflare Worker), apontado por `base_url` no `config.yml`. **Não testei isso.** Conferir a documentação do Sveltia CMS e do Decap CMS antes de fechar.
3. A Bruna precisa de uma conta no GitHub com permissão de escrita no repositório.

Também **não testei no navegador** o painel em si nem o envio de fotos por ele. O que foi testado: o site lê as fotos que estiverem em `src/assets/produtos/` (o Astro reduz e converte para WebP no build) e aceita campos vazios. No primeiro envio de foto pelo painel, conferir se o arquivo cai em `src/assets/produtos/` e se o caminho gravado no produto começa com `../../assets/produtos/`.

## Notas de design

- Texto em Morango só aparece em fundo Nata e em tamanho grande (contraste 4,3:1). Botões usam branco sobre Morango (4,6:1). Sobre Chantilly e Lavanda, os títulos usam Ameixa.
- O logo horizontal é o que o manual indica para cabeçalhos, mas a palavra BAKERY fica bem pequena no topo do site.
- Animações (corações, brilho, gatinho) têm botão "Pausar animações" e ficam desligadas quando o sistema pede "reduzir movimento".

