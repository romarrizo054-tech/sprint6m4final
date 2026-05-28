
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './db.js';
import verificarToken from './middlewares/authMiddleware.js';

import authrutas from './rutas/authrutas.js';
import productoRutas from './rutas/productoRutas.js'; 

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/', (req, res) => {
    res.json({ mensaje: 'API funcionando correctamente' });
});

// ENGANCHAMOS EL MVC (Login, Registro y Catálogo)
app.use('/api', authrutas);
app.use('/api/productos', productoRutas);


app.post('/api/carrito/agregar', verificarToken, (req, res) => {
    const usuario_id = req.usuario.id;
    const { product_id, cantidad } = req.body;
    const buscarCarrito = `SELECT * FROM carts WHERE user_id = ?`;
    
    db.query(buscarCarrito, [usuario_id], (err, carritoResult) => {
        if (err) return res.status(500).json({ mensaje: 'Error del servidor' });
        
        if (carritoResult.length === 0) {
            const crearCarrito = `INSERT INTO carts (user_id) VALUES (?)`;
            db.query(crearCarrito, [usuario_id], (err2, nuevoCarrito) => {
                if (err2) return res.status(500).json({ mensaje: 'Error creando carrito' });
                agregarProducto(nuevoCarrito.insertId);
            });
        } else {
            agregarProducto(carritoResult[0].id);
        }
        
        function agregarProducto(carrito_id) {
            const sql = `INSERT INTO cart_items (cart_id, product_id, cantidad) VALUES (?, ?, ?)`;
            db.query(sql, [carrito_id, product_id, cantidad || 1], (err3) => {
                if (err3) return res.status(500).json({ mensaje: 'Error agregando producto' });
                res.json({ mensaje: 'Producto agregado al carrito' });
            });
        }
    });
});

app.get('/api/carrito', verificarToken, (req, res) => {
    const usuario_id = req.usuario.id;
    const sql = `
        SELECT cart_items.id, productos.nombre, productos.precio, productos.imagen, cart_items.cantidad
        FROM carts
        JOIN cart_items ON carts.id = cart_items.cart_id
        JOIN productos ON productos.id = cart_items.product_id
        WHERE carts.user_id = ?
    `;
    db.query(sql, [usuario_id], (err, result) => {
        if (err) return res.status(500).json({ mensaje: 'Error obteniendo carrito' });
        res.json(result);
    });
});

app.delete('/api/carrito/:id', verificarToken, (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM cart_items WHERE id = ?`;
    db.query(sql, [id], (err) => {
        if (err) return res.status(500).json({ mensaje: 'Error eliminando producto del carrito' });
        res.json({ mensaje: 'Producto eliminado del carrito' });
    });
});

app.post('/api/carrito/finalizar', verificarToken, (req, res) => {
    const usuario_id = req.usuario.id;
    const buscarCarrito = `SELECT id FROM carts WHERE user_id = ?`;
    db.query(buscarCarrito, [usuario_id], (err, carritoResult) => {
        if (err) return res.status(500).json({ mensaje: 'Error del servidor' });
        if (carritoResult.length === 0) return res.status(400).json({ mensaje: 'Carrito vacío' });

        const carrito_id = carritoResult[0].id;
        const sqlItems = `
            SELECT cart_items.product_id, cart_items.cantidad, productos.precio
            FROM cart_items
            JOIN productos ON productos.id = cart_items.product_id
            WHERE cart_items.cart_id = ?
        `;

        db.query(sqlItems, [carrito_id], (itemsErr, items) => {
            if (itemsErr) return res.status(500).json({ mensaje: 'Error obteniendo items del carrito' });
            if (items.length === 0) return res.status(400).json({ mensaje: 'Carrito vacío' });

            const total = items.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
            const crearOrden = `INSERT INTO orders (user_id, total) VALUES (?, ?)`;

            db.query(crearOrden, [usuario_id, total], (orderErr, orderResult) => {
                if (orderErr) return res.status(500).json({ mensaje: 'Error creando orden' });
                const orderId = orderResult.insertId;
                const orderItemsValues = items.map((item) => [orderId, item.product_id, item.cantidad, item.precio]);
                const insertarItems = `INSERT INTO order_items (order_id, product_id, cantidad, precio) VALUES ?`;

                db.query(insertarItems, [orderItemsValues], (insertErr) => {
                    if (insertErr) return res.status(500).json({ mensaje: 'Error agregando items a la orden' });

                    const borrarCarrito = `DELETE FROM cart_items WHERE cart_id = ?`;
                    db.query(borrarCarrito, [carrito_id], (deleteErr) => {
                        if (deleteErr) return res.status(500).json({ mensaje: 'Error limpiando carrito' });
                        res.json({ mensaje: 'Compra realizada', orderId });
                    });
                });
            });
        });
    });
});

// Arrancamos el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(` Servidor corriendo en http://localhost:${PORT}`);
});