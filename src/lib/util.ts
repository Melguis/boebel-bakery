export function linkWhatsApp(whatsapp: string, texto: string): string {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`;
}

/** 556199619642 -> (61) 9961-9642 ; 5561999619642 -> (61) 99961-9642 */
export function telefoneFormatado(digitos: string): string {
  const d = digitos.replace(/\D/g, '');
  const nacional = d.startsWith('55') ? d.slice(2) : d;
  const ddd = nacional.slice(0, 2);
  const resto = nacional.slice(2);
  const corte = resto.length === 9 ? 5 : 4;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

export function precoFormatado(preco?: number, aPartirDe = false, unidade?: string): string {
  if (preco === undefined) return 'Consulte o valor';
  const valor = preco.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: Number.isInteger(preco) ? 0 : 2,
  });
  return `${aPartirDe ? 'a partir de ' : ''}${valor}${unidade ? ` por ${unidade}` : ''}`;
}

/** Nome da categoria sem espaços, para usar em atributos data-*. */
export function idCategoria(categoria: string): string {
  return categoria.replace(/\s+/g, '-');
}

/** Número estável a partir de um texto, para variar o desenho dos placeholders. */
export function semente(texto: string): number {
  let h = 7;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return h + 1;
}
