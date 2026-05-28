# 🛒 Marketplace Catamarca

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![MySQL](https://img.shields.io/badge/mysql-4479A1.svg?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=Cloudinary&logoColor=white)

Un sistema integral de comercio electrónico (E-commerce) desarrollado con arquitectura Cliente-Servidor. Permite a los usuarios publicar, comprar y moderar productos locales, implementando un sistema seguro de autenticación y carga de imágenes en la nube.

---

## ✨ Características Principales

* **Autenticación y Autorización:** Sistema de Login y Registro seguro utilizando JWT (JSON Web Tokens) y encriptación de contraseñas con Bcrypt.
* **Sistema de Roles:** * 👤 **Cliente:** Puede comprar y publicar sus propios productos.
  * 🛡️ **Moderador / Admin:** Acceso a un panel exclusivo para aprobar o rechazar publicaciones pendientes.
* **Carga de Imágenes en la Nube:** Integración nativa con la API de Cloudinary para el alojamiento optimizado de las fotos de los productos.
* **Carrito de Compras:** Sistema completo para agregar, eliminar y procesar el checkout de los productos seleccionados.
* **Arquitectura Escalable:** Separación estricta de responsabilidades entre el cliente (Frontend) y el servidor (Backend), implementando el patrón MVC (Modelos, Vistas, Controladores) en la API.

---

## 🛠️ Tecnologías Utilizadas

### Frontend (Cliente)
* **React.js** + **Vite** para un renderizado y desarrollo ultra rápido.
* **Tailwind CSS** procesado de forma nativa para los estilos.
* **React Router Dom** para la navegación.
* **Axios** para el consumo de la API.
* **Context API** para el manejo global del estado (Autenticación y Productos).
* **React Toastify** para notificaciones interactivas.

### Backend (Servidor)
* **Node.js** con **Express.js**.
* **MySQL** + **mysql2** para la base de datos relacional.
* **JSON Web Token (JWT)** para la protección de rutas (Middlewares).
* **Dotenv** para el manejo de variables de entorno seguras.

---

## 🚀 Instalación y Uso

Al estar dividido en dos entornos, es necesario levantar ambos servidores por separado.

