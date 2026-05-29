import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { pedidoSchema } from '../schemas/schemas';
import { HTMLDelete, HTMLPost, transport } from '../lib/email';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const data = pedidoSchema.parse(req.body);

    const resultado = await prisma.$transaction(async (tx) => {
      let valorTotal = 0;

      for (const item of data.itens) {
        const produto = await tx.produto.findUnique({
          where: {
            id: item.produtoId,
          },
        });

        if (!produto) {
          throw new Error('Produto não encontrado');
        }

        if (produto.estoque < item.quantidade) {
          throw new Error('Estoque insuficiente');
        }

        valorTotal += Number(produto.preco) * item.quantidade;
      }

      const cliente = await tx.cliente.findUnique({
        where: {
          id: data.clienteId,
        },
      });

      if (!cliente) {
        throw new Error('Cliente não encontrado');
      }

      if (Number(cliente.saldo) < valorTotal) {
        throw new Error('Saldo insuficiente');
      }

      const novoPedido = await tx.pedido.create({
        data: {
          clienteId: data.clienteId,
          valorTotal,
        },
      });

      for (const item of data.itens) {
        const produto = await tx.produto.findUnique({
          where: {
            id: item.produtoId,
          },
        });

        await tx.itemPedido.create({
          data: {
            pedidoId: novoPedido.id,
            produtoId: item.produtoId,
            quantidade: item.quantidade,
            preco: produto!.preco,
          },
        });

        await tx.produto.update({
          where: {
            id: item.produtoId,
          },

          data: {
            estoque: {
              decrement: item.quantidade,
            },
          },
        });
      }

      await tx.cliente.update({
        where: {
          id: data.clienteId,
        },

        data: {
          saldo: {
            decrement: valorTotal,
          },
        },
      });

      return {
        pedido: novoPedido,
        cliente,
        valorTotal,
      };
    });

    await transport.sendMail({
      from: 'senacpedidos@email.com',
      to: resultado.cliente.email,
      subject: 'Compra realizada com sucesso',
      html: HTMLPost(resultado, data),
    });

    return res.status(201).json(resultado.pedido);
  } catch (error: any) {
    return res.status(400).json({
      error: error.message,
    });
  }
});

router.get('/', async (req, res) => {
  const pedidos = await prisma.pedido.findMany({
    include: {
      cliente: true,

      itens: {
        include: {
          produto: true,
        },
      },
    },
  });

  return res.json(pedidos);
});

router.delete('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

    const resultado = await prisma.$transaction(async (tx) => {
      const pedido = await tx.pedido.findUnique({
        where: { id },
        include: {
          itens: true,
        },
      });

      if (!pedido) {
        throw new Error('Pedido não encontrado');
      }

      for (const item of pedido.itens) {
        await tx.produto.update({
          where: {
            id: item.produtoId,
          },
          data: {
            estoque: {
              increment: item.quantidade,
            },
          },
        });
      }

      const cliente = await tx.cliente.findUnique({
        where: {
          id: pedido.clienteId,
        },
      });

      if (!cliente) {
        throw new Error('Cliente não encontrado');
      }

      const clienteAtualizado = await tx.cliente.update({
        where: {
          id: pedido.clienteId,
        },
        data: {
          saldo: {
            increment: pedido.valorTotal,
          },
        },
      });

      await tx.itemPedido.deleteMany({
        where: {
          pedidoId: id,
        },
      });

      await tx.pedido.delete({
        where: {
          id,
        },
      });

      return {
        cliente: clienteAtualizado,
        pedidoId: id,
        valorEstornado: pedido.valorTotal,
        itens: pedido.itens,
      };
    });

    await transport.sendMail({
      from: 'senacpedidos@email.com',
      to: resultado.cliente.email,
      subject: `Pedido #${resultado.pedidoId} cancelado com sucesso`,
      html: HTMLDelete(resultado),
    });

    return res.json({
      message: 'Pedido deletado e e-mail de cancelamento enviado.',
    });
  } catch (error: any) {
    return res.status(400).json({
      error: error.message,
    });
  }
});

export default router;
