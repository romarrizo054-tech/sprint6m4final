import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'default_jwt_secret';

const verificarToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    // Verificar si existe header
    if (!authHeader) {

        return res.status(401).json({
            mensaje: 'Token requerido'
        });
    }

    // Formato:
    // Bearer TOKEN
    const token = authHeader.split(' ')[1];

    // Verificar token
    try {

        const decoded = jwt.verify(
            token,
            JWT_SECRET
        );

        // Guardamos datos usuario
        req.usuario = decoded;

        next();

    } catch (error) {

        return res.status(403).json({
            mensaje: 'Token inválido'
        });
    }
};

export default verificarToken;