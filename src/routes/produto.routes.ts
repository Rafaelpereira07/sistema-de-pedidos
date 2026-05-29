import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { produtoSchema } from '../schemas/schemas';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const data = produtoSchema.parse(req.body);

    const produto = await prisma.produto.create({
      data,
    });

    return res.status(201).json(produto);
  } catch (error: any) {
    return res.status(400).json({
      error: error.message,
    });
  }
});

router.get('/', async (req, res) => {
  const produtos = await prisma.produto.findMany();

  return res.json(produtos);
});

export default router;
