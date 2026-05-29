import { Router } from 'express';

import clienteRoutes from './cliente.routes';
import produtoRoutes from './produto.routes';
import depositoRoutes from './deposito.routes';
import pedidoRoutes from './pedido.routes';

const router = Router();

router.use('/clientes', clienteRoutes);
router.use('/produtos', produtoRoutes);
router.use('/depositos', depositoRoutes);
router.use('/pedidos', pedidoRoutes);

export default router;
