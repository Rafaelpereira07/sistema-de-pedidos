import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { clienteSchema } from '../schemas/schemas';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const data = clienteSchema.parse(req.body);

    const cliente = await prisma.cliente.create({
      data,
    });

    return res.status(201).json(cliente);
  } catch (error: any) {
    return res.status(400).json({
      error: error.message,
    });
  }
});

router.get('/', async (req, res) => {
  const clientes = await prisma.cliente.findMany();

  return res.json(clientes);
});

export default router;
