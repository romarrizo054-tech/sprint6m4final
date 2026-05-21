import mysql from 'mysql2';
import bcrypt from 'bcrypt';

// Creamos la conexión con los datos de tu MySQL local
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '2003', // Cambiá esto por tu clave de MySQL
    database: 'marketplace_catamarca'
});

db.connect((err) => {
    if (err) {
        console.error(' Error al conectar a la base de datos:', err);
        return;
    }
    console.log('Conectado a la base de datos MySQL');

    const ensureColumn = (column, definition, callback) => {
        db.query(`SHOW COLUMNS FROM productos LIKE '${column}'`, (colErr, colResult) => {
            if (colErr) {
                return callback(colErr);
            }
            if (colResult.length === 0) {
                db.query(`ALTER TABLE productos ADD COLUMN ${definition}`, callback);
            } else {
                callback();
            }
        });
    };

    ensureColumn('usuario_id', 'usuario_id INT NULL', (usuarioErr) => {
        if (usuarioErr) {
            console.error(' Error al inicializar columna usuario_id:', usuarioErr);
            return;
        }
        ensureColumn('estado', "estado VARCHAR(50) NOT NULL DEFAULT 'pendiente'", (estadoErr) => {
            if (estadoErr) {
                console.error(' Error al inicializar columna estado:', estadoErr);
                return;
            }
            ensureColumn('imagenes', 'imagenes TEXT NULL', (imagenesErr) => {
                if (imagenesErr) {
                    console.error(' Error al inicializar columna imagenes:', imagenesErr);
                    return;
                }
                ensureColumn('motivo_rechazo', 'motivo_rechazo TEXT NULL', (motivoErr) => {
                    if (motivoErr) {
                        console.error(' Error al inicializar columna motivo_rechazo:', motivoErr);
                        return;
                    }
                    console.log('Esquema de productos verificado');
                });
            });
            // Crear tablas relacionadas con carrito y órdenes si no existen
            const createTables = [
                `CREATE TABLE IF NOT EXISTS carts (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT NOT NULL
                )`,
                `CREATE TABLE IF NOT EXISTS cart_items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    cart_id INT NOT NULL,
                    product_id INT NOT NULL,
                    cantidad INT DEFAULT 1
                )`,
                `CREATE TABLE IF NOT EXISTS orders (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT NOT NULL,
                    total DECIMAL(10,2) DEFAULT 0,
                    estado VARCHAR(50) DEFAULT 'pagado',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`,
                `CREATE TABLE IF NOT EXISTS order_items (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    order_id INT NOT NULL,
                    product_id INT NOT NULL,
                    cantidad INT DEFAULT 1,
                    precio DECIMAL(10,2) DEFAULT 0
                )`
            ];

            let pending = createTables.length;
            createTables.forEach((sql) => {
                db.query(sql, (err) => {
                    if (err) {
                        console.error(' Error al crear tabla:', err);
                    }
                    pending -= 1;
                    if (pending === 0) {
                        console.log('Tablas de carrito y órdenes verificadas/creadas');
                        // Crear usuarios de prueba (moderador y admin) si no existen
                        const testUsers = [
                            { nombre: 'Moderador', email: 'moderator@example.com', password: 'moderatorpass', rol: 'moderador' },
                            { nombre: 'Admin', email: 'admin@example.com', password: 'adminpass', rol: 'admin' }
                        ];
                        testUsers.forEach((u) => {
                            db.query('SELECT id FROM usuarios WHERE email = ?', [u.email], (selErr, selRes) => {
                                if (selErr) {
                                    console.error(' Error buscando usuario de prueba:', selErr);
                                    return;
                                }
                                if (selRes.length === 0) {
                                    // Si el rol 'moderador' no está presente en el ENUM, actualizar la columna
                                    if (u.rol === 'moderador') {
                                        db.query("SHOW COLUMNS FROM usuarios LIKE 'rol'", (colErr, colRes) => {
                                            if (colErr) return console.error(' Error verificando rol enum:', colErr);
                                            const type = colRes[0].Type; // e.g. "enum('cliente','admin')"
                                            if (!type.includes('moderador')) {
                                                const newType = "ENUM('cliente','admin','moderador') DEFAULT 'cliente'";
                                                db.query(`ALTER TABLE usuarios MODIFY COLUMN rol ${newType}`, (altErr) => {
                                                    if (altErr) return console.error(' Error agregando rol moderador:', altErr);
                                                    insertUser();
                                                });
                                            } else {
                                                insertUser();
                                            }
                                        });
                                    } else {
                                        insertUser();
                                    }

                                    function insertUser() {
                                        const hashed = bcrypt.hashSync(u.password, 10);
                                        db.query('INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)', [u.nombre, u.email, hashed, u.rol], (insErr) => {
                                            if (insErr) {
                                                console.error(' Error creando usuario de prueba:', insErr);
                                            } else {
                                                console.log(`Usuario de prueba creado: ${u.email}`);
                                            }
                                        });
                                    }
                                }
                            });
                        });
                    }
                });
            });
        });
    });
});

export default db;