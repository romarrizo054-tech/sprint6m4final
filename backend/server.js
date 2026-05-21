/* eslint-env node */
/* global process */
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import db from './db.js';
import verificarToken from '../src/middlewares/authMiddleware.js';

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'default_jwt_secret';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/', (req, res) => {
    res.json({ mensaje: 'API funcionando correctamente' });
});

app.post('/api/register', async (req, res) => {
    const { nombre, email, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = `
            INSERT INTO usuarios
            (nombre, email, password, rol)
            VALUES (?, ?, ?, 'cliente')
        `;
        db.query(sql, [nombre, email, hashedPassword], (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ mensaje: 'Error al registrar usuario' });
            }
            res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error en el servidor' });
    }
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const sql = `
        SELECT * FROM usuarios
        WHERE email = ?
    `;
    db.query(sql, [email], async (err, result) => {
        if (err) {
            return res.status(500).json({ mensaje: 'Error en el servidor' });
        }
        if (result.length === 0) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }
        const usuario = result[0];
        const passwordCorrecta = await bcrypt.compare(password, usuario.password);
        if (!passwordCorrecta) {
            return res.status(401).json({ mensaje: 'Contraseña incorrecta' });
        }
        const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            mensaje: 'Login exitoso',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });
    });
});

const normalizeImagenes = (imagenes) => {
    if (!imagenes) return null;
    if (Array.isArray(imagenes)) return JSON.stringify(imagenes);
    if (typeof imagenes === 'string') {
        try {
            const parsed = JSON.parse(imagenes);
            if (Array.isArray(parsed)) return JSON.stringify(parsed);
        } catch {
            // Ignorar error y seguir con string simple
        }
        return JSON.stringify([imagenes]);
    }
    return JSON.stringify(imagenes);
};

app.post('/api/productos', verificarToken, (req, res) => {
    console.log('POST /api/productos called by user', req.usuario?.id);
    console.log('body keys:', Object.keys(req.body));
    const { nombre, precio, descripcion, imagen, categoria, imagenes } = req.body;
    const usuario_id = req.usuario.id;
    const imagenesString = normalizeImagenes(imagenes);

    if (!nombre || !precio || !categoria) {
        console.warn('Datos incompletos en POST /api/productos', { nombre, precio, categoria });
        return res.status(400).json({ mensaje: 'Faltan campos obligatorios' });
    }

    const sql = `
        INSERT INTO productos
        (
            nombre,
            precio,
            descripcion,
            imagen,
            imagenes,
            categoria,
            usuario_id,
            estado
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 'pendiente')
    `;
    db.query(sql, [nombre, precio, descripcion || null, imagen || null, imagenesString, categoria, usuario_id], (err) => {
        if (err) {
            console.error('Error en INSERT productos:', err);
            console.error('Insert params:', { nombre, precio, descripcion: !!descripcion, imagen: !!imagen, categoria, usuario_id });
            return res.status(500).json({ mensaje: 'Error al crear producto', error: err.message });
        }
        res.status(201).json({ mensaje: 'Producto enviado para revisión' });
    });
});

app.get('/api/productos', (req, res) => {
    const { search, categoria } = req.query;
    let sql = `
        SELECT * FROM productos
        WHERE estado = 'aprobado'
    `;
    const params = [];
    if (search) {
        sql += ` AND nombre LIKE ? `;
        params.push(`%${search}%`);
    }
    if (categoria) {
        sql += ` AND categoria = ? `;
        params.push(categoria);
    }
    sql += ` ORDER BY created_at DESC `;
    db.query(sql, params, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al obtener productos' });
        }
        res.json(result);
    });
});

app.get('/api/productos/pendientes', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'moderador' && req.usuario.rol !== 'admin') {
        return res.status(403).json({ mensaje: 'No autorizado' });
    }
    const sql = `
        SELECT * FROM productos
        WHERE estado = 'pendiente'
        ORDER BY created_at DESC
    `;
    db.query(sql, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al obtener productos pendientes' });
        }
        res.json(result);
    });
});

app.get('/api/mis-productos', verificarToken, (req, res) => {
    const usuario_id = req.usuario.id;
    const sql = `
        SELECT * FROM productos
        WHERE usuario_id = ?
        ORDER BY created_at DESC
    `;
    db.query(sql, [usuario_id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al obtener productos' });
        }
        res.json(result);
    });
});

app.delete('/api/productos/:id', verificarToken, (req, res) => {
    const { id } = req.params;
    const buscarSql = `
        SELECT * FROM productos
        WHERE id = ?
    `;
    db.query(buscarSql, [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error del servidor' });
        }
        if (result.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        const producto = result[0];
        const esDueno = producto.usuario_id === req.usuario.id;
        const esAdmin = req.usuario.rol === 'admin';
        if (!esDueno && !esAdmin) {
            return res.status(403).json({ mensaje: 'No autorizado' });
        }
        const deleteSql = `
            UPDATE productos
            SET estado = 'eliminado'
            WHERE id = ?
        `;
        db.query(deleteSql, [id], (err2) => {
            if (err2) {
                console.error(err2);
                return res.status(500).json({ mensaje: 'Error al eliminar producto' });
            }
            res.json({ mensaje: 'Producto eliminado' });
        });
    });
});

app.put('/api/productos/:id', verificarToken, (req, res) => {
    const { id } = req.params;
    const { nombre, precio, descripcion, imagen, categoria, imagenes } = req.body;
    const buscarSql = `
        SELECT * FROM productos
        WHERE id = ?
    `;
    db.query(buscarSql, [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error del servidor' });
        }
        if (result.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        const producto = result[0];
        const esDueno = producto.usuario_id === req.usuario.id;
        const esAdmin = req.usuario.rol === 'admin';
        if (!esDueno && !esAdmin) {
            return res.status(403).json({ mensaje: 'No autorizado' });
        }
        const imagenesString = imagenes !== undefined ? normalizeImagenes(imagenes) : producto.imagenes;
        let updateSql;
        let params;
        if (esAdmin) {
            updateSql = `
                UPDATE productos
                SET
                    nombre = ?,
                    precio = ?,
                    descripcion = ?,
                    imagen = ?,
                    imagenes = ?,
                    categoria = ?
                WHERE id = ?
            `;
            params = [nombre, precio, descripcion, imagen, imagenesString, categoria, id];
        } else {
            updateSql = `
                UPDATE productos
                SET
                    nombre = ?,
                    precio = ?,
                    descripcion = ?,
                    imagen = ?,
                    imagenes = ?,
                    categoria = ?,
                    estado = 'pendiente',
                    motivo_rechazo = NULL
                WHERE id = ?
            `;
            params = [nombre, precio, descripcion, imagen, imagenesString, categoria, id];
        }
        db.query(updateSql, params, (err2) => {
            if (err2) {
                console.error(err2);
                return res.status(500).json({ mensaje: 'Error al actualizar producto' });
            }
            res.json({ mensaje: 'Producto actualizado' });
        });
    });
});

app.get('/api/productos/:id', (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT * FROM productos
        WHERE id = ?
    `;
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al obtener producto' });
        }
        if (result.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        res.json(result[0]);
    });
});

app.put('/api/productos/moderar/:id', verificarToken, (req, res) => {
    if (req.usuario.rol !== 'moderador' && req.usuario.rol !== 'admin') {
        return res.status(403).json({ mensaje: 'No autorizado' });
    }
    const { id } = req.params;
    const { nuevoEstado, motivoRechazo } = req.body;
    const sql = `
        UPDATE productos
        SET estado = ?, motivo_rechazo = ?
        WHERE id = ?
    `;
    db.query(sql, [nuevoEstado, motivoRechazo || null, id], (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error al moderar producto' });
        }
        res.json({ mensaje: `Producto ${nuevoEstado}` });
    });
});

app.post('/api/carrito/agregar', verificarToken, (req, res) => {
    const usuario_id = req.usuario.id;
    const { product_id, cantidad } = req.body;
    const buscarCarrito = `
        SELECT * FROM carts
        WHERE user_id = ?
    `;
    db.query(buscarCarrito, [usuario_id], (err, carritoResult) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error del servidor' });
        }
        if (carritoResult.length === 0) {
            const crearCarrito = `
                INSERT INTO carts (user_id)
                VALUES (?)
            `;
            db.query(crearCarrito, [usuario_id], (err2, nuevoCarrito) => {
                if (err2) {
                    console.error(err2);
                    return res.status(500).json({ mensaje: 'Error creando carrito' });
                }
                agregarProducto(nuevoCarrito.insertId);
            });
        } else {
            const carrito_id = carritoResult[0].id;
            agregarProducto(carrito_id);
        }
        function agregarProducto(carrito_id) {
            const sql = `
                INSERT INTO cart_items
                (
                    cart_id,
                    product_id,
                    cantidad
                )
                VALUES (?, ?, ?)
            `;
            db.query(sql, [carrito_id, product_id, cantidad || 1], (err3) => {
                if (err3) {
                    console.error(err3);
                    return res.status(500).json({ mensaje: 'Error agregando producto' });
                }
                res.json({ mensaje: 'Producto agregado al carrito' });
            });
        }
    });
});

app.get('/api/carrito', verificarToken, (req, res) => {
    const usuario_id = req.usuario.id;
    const sql = `
        SELECT
            cart_items.id,
            productos.nombre,
            productos.precio,
            productos.imagen,
            cart_items.cantidad
        FROM carts
        JOIN cart_items
            ON carts.id = cart_items.cart_id
        JOIN productos
            ON productos.id = cart_items.product_id
        WHERE carts.user_id = ?
    `;
    db.query(sql, [usuario_id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error obteniendo carrito' });
        }
        res.json(result);
    });
});

app.post('/api/carrito/finalizar', verificarToken, (req, res) => {
    const usuario_id = req.usuario.id;
    const carritoSql = `
        SELECT
            productos.id,
            productos.precio,
            cart_items.cantidad
        FROM carts
        JOIN cart_items
            ON carts.id = cart_items.cart_id
        JOIN productos
            ON productos.id = cart_items.product_id
        WHERE carts.user_id = ?
    `;
    db.query(carritoSql, [usuario_id], (err, productos) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error obteniendo carrito' });
        }
        if (productos.length === 0) {
            return res.status(400).json({ mensaje: 'El carrito está vacío' });
        }
        let total = 0;
        productos.forEach((producto) => {
            total += producto.precio * producto.cantidad;
        });
        const orderSql = `
            INSERT INTO orders
            (user_id, total, estado)
            VALUES (?, ?, 'pagado')
        `;
        db.query(orderSql, [usuario_id, total], (err2, orderResult) => {
            if (err2) {
                console.error(err2);
                return res.status(500).json({ mensaje: 'Error creando orden' });
            }
            const order_id = orderResult.insertId;
            const values = productos.map((producto) => [order_id, producto.id, producto.cantidad, producto.precio]);
            const itemsSql = `
                INSERT INTO order_items
                (
                    order_id,
                    product_id,
                    cantidad,
                    precio
                )
                VALUES ?
            `;
            db.query(itemsSql, [values], (err3) => {
                if (err3) {
                    console.error(err3);
                    return res.status(500).json({ mensaje: 'Error guardando compra' });
                }
                const deleteSql = `
                    DELETE cart_items
                    FROM cart_items
                    JOIN carts
                    ON carts.id = cart_items.cart_id
                    WHERE carts.user_id = ?
                `;
                db.query(deleteSql, [usuario_id], (err4) => {
                    if (err4) {
                        console.error(err4);
                        return res.status(500).json({ mensaje: 'Error vaciando carrito' });
                    }
                    res.json({ mensaje: 'Compra realizada correctamente', total });
                });
            });
        });
    });
});

app.delete('/api/carrito/:id', verificarToken, (req, res) => {
    const { id } = req.params;
    const sql = `
        DELETE FROM cart_items
        WHERE id = ?
    `;
    db.query(sql, [id], (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensaje: 'Error eliminando producto' });
        }
        res.json({ mensaje: 'Producto eliminado del carrito' });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});
