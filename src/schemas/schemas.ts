import { z } from 'zod';

export const clienteSchema = z.object({
  nome: z.string().min(3),
  email: z.email(),
});

export const produtoSchema = z.object({
  nome: z.string(),
  preco: z.number(),
  estoque: z.number(),
});

export const depositoSchema = z.object({
  clienteId: z.number(),
  valor: z.number().positive(),
});

export const pedidoSchema = z.object({
  clienteId: z.number(),

  itens: z.array(
    z.object({
      produtoId: z.number(),
      quantidade: z.number().positive(),
    }),
  ),
});
