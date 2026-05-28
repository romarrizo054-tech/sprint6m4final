import db from '../db.js';

export const crearUsuario = (nombre, email, passwordEncriptada, callback) => {
    const sql = "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, 'cliente')";
    db.query(sql, [nombre, email, passwordEncriptada], callback);
};

export const buscarUsuarioPorEmail = (email, callback) => {
    const sql = "SELECT * FROM usuarios WHERE email = ?";
    db.query(sql, [email], callback);
};