# ERP Hotel y Restaurante Rosita

Sistema de gestión hotelera desarrollado con Node.js, Express y PostgreSQL.

## Requisitos previos

- Node.js 18 LTS o superior → https://nodejs.org
- PostgreSQL 15 → https://www.postgresql.org/download/
- VS Code → https://code.visualstudio.com

## Instalación

```bash
# 1. Clonar o descomprimir el proyecto
cd ERP_Hotelero

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
#    Copiar .env.example como .env y completar los datos de tu BD
copy .env.example .env

# 4. Crear la base de datos en PostgreSQL
#    (Ver carpeta /sql/ — Actividad 2)

# 5. Iniciar el servidor
npm start
```

El servidor queda disponible en: http://localhost:3000

## Estructura del proyecto

```
ERP_Hotelero/
├── config/
│   └── db.js              # Conexión PostgreSQL
├── controllers/           # Lógica de negocio por módulo
├── middlewares/
│   ├── authMiddleware.js  # Verificación JWT
│   └── roleMiddleware.js  # Control de acceso por rol
├── models/                # Consultas a la base de datos
├── routes/                # Enrutadores Express por módulo
├── views/                 # Vistas HTML (Bootstrap 5)
├── public/                # CSS y JS del cliente
├── app.js                 # Configuración de Express
├── server.js              # Punto de entrada
└── .env.example           # Plantilla de variables de entorno
```

## Roles del sistema

| Rol | Acceso |
|-----|--------|
| Admin | Acceso total |
| Recepcionista | Reservas, habitaciones, clientes |
| JefeBodega | Inventario |

## Proyecto académico

- **Programa:** Tecnología en Análisis y Desarrollo de Software — SENA
- **Ficha:** 2758274
- **Aprendiz:** Lidya Julieth Lozano Cruz
