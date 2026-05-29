import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { depositoSchema } from '../schemas/schemas';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const data = depositoSchema.parse(req.body);

    const deposito = await prisma.$transaction(async (tx) => {
      const novoDeposito = await tx.deposito.create({
        data,
      });

      await tx.cliente.update({
        where: {
          id: data.clienteId,
        },

        data: {
          saldo: {
            increment: data.valor,
          },
        },
      });

      return novoDeposito;
    });

    return res.status(201).json(deposito);
  } catch (error: any) {
    return res.status(400).json({
      error: error.message,
    });
  }
});

router.get('/', async (req, res) => {
  const depositos = await prisma.deposito.findMany({
    include: {
      cliente: true,
    },
  });

  return res.json(depositos);
});

export default router;
