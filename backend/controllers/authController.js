import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { crearUsuario, buscarUsuarioPorEmail } from '../model/usuarioModel.js';

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'default_jwt_secret';

export const register = async (req, res) => {
    const { nombre, email, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        crearUsuario(nombre, email, hashedPassword, (err) => {
            if (err) return res.status(500).json({ mensaje: 'Error al registrar usuario' });
            res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
        });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor' });
    }
};

export const login = (req, res) => {
    const { email, password } = req.body;
    buscarUsuarioPorEmail(email, async (err, result) => {
        if (err) return res.status(500).json({ mensaje: 'Error en el servidor' });
        if (result.length === 0) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

        const usuario = result[0];
        const passwordCorrecta = await bcrypt.compare(password, usuario.password);
        if (!passwordCorrecta) return res.status(401).json({ mensaje: 'Contraseña incorrecta' });

        const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            mensaje: 'Login exitoso',
            token,
            usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
        });
    });
};