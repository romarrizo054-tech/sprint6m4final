import express from 'express';
import verificarToken from '../middlewares/authMiddleware.js';
import {
  getProductos,
  getProducto,
  createProducto,
  updateProducto,
  deleteProducto,
  getMisProductos,
  getProductosPendientes,
  moderateProducto
} from '../controllers/productoController.js';

const router = express.Router();

router.get('/mis-productos', verificarToken, getMisProductos);
router.get('/pendientes', verificarToken, getProductosPendientes);
router.put('/moderar/:id', verificarToken, moderateProducto);
router.post('/', verificarToken, createProducto);
router.put('/:id', verificarToken, updateProducto);
router.delete('/:id', verificarToken, deleteProducto);
router.get('/:id', getProducto);
router.get('/', getProductos);

export default router;