import db from '../db.js';

export const obtenerProductosAprobados = (search, categoria, callback) => {
    let sql = `SELECT * FROM productos WHERE estado = 'aprobado'`;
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

    db.query(sql, params, callback);
};

export const obtenerProductoPorId = (id, callback) => {
    const sql = `SELECT * FROM productos WHERE id = ?`;
    db.query(sql, [id], callback);
};

export const crearProducto = (producto, callback) => {
    const sql = `INSERT INTO productos (nombre, precio, descripcion, imagen, imagenes, categoria, estado, usuario_id) VALUES (?, ?, ?, ?, ?, ?, 'pendiente', ?)`;
    const { nombre, precio, descripcion, imagen, imagenes, categoria, usuario_id } = producto;
    const imagenesTexto = imagenes ? JSON.stringify(imagenes) : null;
    db.query(sql, [nombre, precio, descripcion, imagen, imagenesTexto, categoria, usuario_id], callback);
};

export const actualizarProducto = (id, producto, callback) => {
    const sql = `UPDATE productos SET nombre = ?, precio = ?, descripcion = ?, imagen = ?, imagenes = ?, categoria = ?, estado = ?, motivo_rechazo = ? WHERE id = ?`;
    const { nombre, precio, descripcion, imagen, imagenes, categoria, estado, motivo_rechazo } = producto;
    const imagenesTexto = imagenes ? JSON.stringify(imagenes) : null;
    db.query(sql, [nombre, precio, descripcion, imagen, imagenesTexto, categoria, estado, motivo_rechazo, id], callback);
};

export const eliminarProducto = (id, callback) => {
    const sql = `DELETE FROM productos WHERE id = ?`;
    db.query(sql, [id], callback);
};

export const obtenerProductosPorUsuario = (usuario_id, callback) => {
    const sql = `SELECT * FROM productos WHERE usuario_id = ? ORDER BY created_at DESC`;
    db.query(sql, [usuario_id], callback);
};

export const obtenerProductosPendientes = (callback) => {
    const sql = `SELECT * FROM productos WHERE estado = 'pendiente' ORDER BY created_at DESC`;
    db.query(sql, callback);
};

export const moderarProducto = (id, nuevoEstado, motivoRechazo, callback) => {
    const sql = `UPDATE productos SET estado = ?, motivo_rechazo = ? WHERE id = ?`;
    db.query(sql, [nuevoEstado, motivoRechazo || null, id], callback);
};