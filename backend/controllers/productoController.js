import jwt from 'jsonwebtoken';
import {
    obtenerProductosAprobados,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    obtenerProductosPorUsuario,
    obtenerProductosPendientes,
    moderarProducto
} from '../model/productModel.js';

const JWT_SECRET = process.env.JWT_SECRET || 'default_jwt_secret';

const decodeTokenOptional = (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return null;
    const token = authHeader.split(' ')[1];
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch {
        return null;
    }
};

export const getProductos = (req, res) => {
    const { search, categoria } = req.query;
    
    obtenerProductosAprobados(search, categoria, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al obtener productos' });
        }
        res.json(result);
    });
};

export const getProducto = (req, res) => {
    const { id } = req.params;
    const usuario = decodeTokenOptional(req);

    obtenerProductoPorId(id, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al obtener producto' });
        }
        if (result.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        const producto = result[0];
        if (producto.estado !== 'aprobado') {
            if (!usuario || (usuario.id !== producto.usuario_id && usuario.rol !== 'admin' && usuario.rol !== 'moderador')) {
                return res.status(404).json({ mensaje: 'Producto no encontrado' });
            }
        }
        res.json(producto);
    });
};

export const createProducto = (req, res) => {
    const usuario_id = req.usuario.id;
    const { nombre, precio, descripcion, imagen, imagenes, categoria } = req.body;
    if (!nombre || !precio || !categoria) {
        return res.status(400).json({ mensaje: 'Faltan campos requeridos' });
    }
    const precioNumber = Number(precio);
    if (Number.isNaN(precioNumber) || precioNumber < 0) {
        return res.status(400).json({ mensaje: 'Precio inválido' });
    }
    crearProducto({ nombre, precio: precioNumber, descripcion, imagen, imagenes, categoria, usuario_id }, (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al crear producto' });
        }
        res.status(201).json({ mensaje: 'Producto enviado a revisión' });
    });
};

export const updateProducto = (req, res) => {
    const usuario_id = req.usuario.id;
    const rol = req.usuario.rol;
    const { id } = req.params;
    const { nombre, precio, descripcion, imagen, imagenes, categoria } = req.body;

    if (!nombre || !precio || !categoria) {
        return res.status(400).json({ mensaje: 'Faltan campos requeridos' });
    }
    const precioNumber = Number(precio);
    if (Number.isNaN(precioNumber) || precioNumber < 0) {
        return res.status(400).json({ mensaje: 'Precio inválido' });
    }

    obtenerProductoPorId(id, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al cargar producto' });
        }
        if (result.length === 0) return res.status(404).json({ mensaje: 'Producto no encontrado' });

        const producto = result[0];
        if (producto.usuario_id !== usuario_id && rol !== 'admin') {
            return res.status(403).json({ mensaje: 'No autorizado para actualizar este producto' });
        }

        const estado = rol === 'admin' ? producto.estado : 'pendiente';
        const motivo_rechazo = rol === 'admin' ? producto.motivo_rechazo : null;

        actualizarProducto(id, { nombre, precio: precioNumber, descripcion, imagen, imagenes, categoria, estado, motivo_rechazo }, (updateErr) => {
            if (updateErr) {
                console.error(updateErr);
                return res.status(500).json({ mensaje: 'Error al actualizar producto' });
            }
            res.json({ mensaje: 'Producto actualizado' });
        });
    });
};

export const deleteProducto = (req, res) => {
    const usuario_id = req.usuario.id;
    const rol = req.usuario.rol;
    const { id } = req.params;

    obtenerProductoPorId(id, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al cargar producto' });
        }
        if (result.length === 0) return res.status(404).json({ mensaje: 'Producto no encontrado' });

        const producto = result[0];
        if (producto.usuario_id !== usuario_id && rol !== 'admin' && rol !== 'moderador') {
            return res.status(403).json({ mensaje: 'No autorizado para eliminar este producto' });
        }

        eliminarProducto(id, (deleteErr) => {
            if (deleteErr) {
                console.error(deleteErr);
                return res.status(500).json({ mensaje: 'Error al eliminar producto' });
            }
            res.json({ mensaje: 'Producto eliminado' });
        });
    });
};

export const getMisProductos = (req, res) => {
    const usuario_id = req.usuario.id;
    obtenerProductosPorUsuario(usuario_id, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al obtener tus productos' });
        }
        res.json(result);
    });
};

export const getProductosPendientes = (req, res) => {
    const rol = req.usuario.rol;
    if (rol !== 'admin' && rol !== 'moderador') {
        return res.status(403).json({ mensaje: 'No autorizado' });
    }
    obtenerProductosPendientes((err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al obtener productos pendientes' });
        }
        res.json(result);
    });
};

export const moderateProducto = (req, res) => {
    const rol = req.usuario.rol;
    if (rol !== 'admin' && rol !== 'moderador') {
        return res.status(403).json({ mensaje: 'No autorizado' });
    }
    const { id } = req.params;
    const { nuevoEstado, motivoRechazo } = req.body;
    const estadosPermitidos = ['aprobado', 'rechazado', 'pendiente'];
    if (!nuevoEstado) {
        return res.status(400).json({ mensaje: 'Estado requerido' });
    }
    if (!estadosPermitidos.includes(nuevoEstado)) {
        return res.status(400).json({ mensaje: 'Estado inválido' });
    }
    moderarProducto(id, nuevoEstado, motivoRechazo, (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al moderar producto' });
        }
        res.json({ mensaje: 'Producto moderado' });
    });
};