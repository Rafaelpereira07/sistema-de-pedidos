import { Decimal } from '@prisma/client/runtime/index-browser';
import nodemailer from 'nodemailer';

export const transport = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'sandbox.smtp.mailtrap.io',
  port: Number(process.env.MAIL_PORT) || 2525,
  auth: {
    user: process.env.MAIL_USER || 'e0e0ef09c9882c',
    pass: process.env.MAIL_PASS || 'feb497b6ae87ff',
  },
});

interface DataPost {
  clienteId: number;
  itens: {
    produtoId: number;
    quantidade: number;
  }[];
}

interface ResultadoPost {
  pedido: {
    valorTotal: Decimal;
    clienteId: number;
    id: number;
  };
  cliente: {
    nome: string;
    email: string;
    saldo: Decimal;
    id: number;
  };
  valorTotal: number;
}

interface ResultadoDelete {
  cliente: {
    nome: string;
    email: string;
    saldo: Decimal;
    id: number;
  };
  pedidoId: number;
  valorEstornado: Decimal;
  itens: {
    pedidoId: number;
    preco: Decimal;
    produtoId: number;
    quantidade: number;
    id: number;
  }[];
}

export function HTMLPost(resultado: ResultadoPost, data: DataPost) {
  const itensHtml = data.itens
    .map(
      (item) => `
          <li>
            Produto ID: ${item.produtoId}
            | Quantidade: ${item.quantidade}
          </li>
        `,
    )
    .join('');
  const html = `
      <div style="
        font-family: Arial;
        padding: 20px;
      ">

        <h1>Pedido ID ${resultado.pedido.id} realizado com sucesso</h1>

        <p>
          Olá, <strong>${resultado.cliente.nome}</strong>
        </p>

        <p>
          Sua compra foi realizada com sucesso.
        </p>

        <p>
          <strong>Valor total:</strong>
          R$ ${resultado.valorTotal.toFixed(2)}
        </p>

        <p>
          Seu saldo atualizado é:
          <strong>
            R$ ${(Number(resultado.cliente.saldo) - resultado.valorTotal).toFixed(2)}
          </strong>
        </p>

        <h2>Itens comprados</h2>

        <ul>
          ${itensHtml}
        </ul>

      </div>
    `;
  return html;
}

export function HTMLDelete(resultado: ResultadoDelete) {
  const itensHtml = resultado.itens
    .map(
      (item) => `
          <li>
            Produto ID: ${item.produtoId}
            | Quantidade devolvida: ${item.quantidade}
          </li>
        `,
    )
    .join('');

  const html = `
      <div style="font-family: Arial; padding: 20px;">
        <h1 style="color: #d9534f;">Pedido #${resultado.pedidoId} Cancelado</h1>

        <p>Olá, <strong>${resultado.cliente.nome}</strong></p>

        <p>Seu pedido foi cancelado com sucesso e os valores foram estornados.</p>

        <p>
          <strong>Valor estornado:</strong>
          R$ ${resultado.valorEstornado}
        </p>

        <p>
          Seu saldo atualizado é:
          <strong>
            R$ ${Number(resultado.cliente.saldo).toFixed(2)}
          </strong>
        </p>

        <h2>Itens que foram cancelados:</h2>
        <ul>
          ${itensHtml}
        </ul>
      </div>
    `;
  return html;
}
