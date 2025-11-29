# Horario Académico - Frontend

Frontend desarrollado en **Angular 21**, **Tailwind CSS** y **PrimeNG** para el sistema de gestión de horarios académicos. Este proyecto consume una API REST desarrollada en NestJS.

## Tecnologías

- **Framework:** Angular 21 (Standalone Components)
- **Estilos:** Tailwind CSS + PrimeIcons
- **Componentes UI:** PrimeNG (Tablas, Modales, Toast, Cards)
- **Gestión de Estado:** Signals
- **Validaciones:** Lógica personalizada de cruce de horarios

---

## Prerrequisitos

Para ejecutar este proyecto necesitas tener instalado:

1.  **Node.js**: Versión 18 o superior (Recomendado v20+).
2.  **Angular CLI**:
    ```
    npm install -g @angular/cli
    ```

---

## Instalación

Sigue estos pasos para levantar el proyecto en tu máquina local:

### 1. Clonar el repositorio
Descarga el código fuente y navega a la carpeta del proyecto:



### 2. Instalar dependencias
Debido a las versiones recientes de Angular, se recomienda usar el flag `--legacy-peer-deps` para evitar conflictos con algunas librerías de UI:

`npm install --legacy-peer-deps`

> **Nota:** Si la instalación falla, prueba borrando la carpeta `node_modules` y el archivo `package-lock.json` y ejecuta el comando nuevamente.

### 3. Configurar conexión al Backend
El frontend espera que el backend esté corriendo en el puerto **3000**.
Verifica que el archivo `src/app/core/services/auth.service.ts` (y los demás servicios) apunten a:
`http://localhost:3000/api`

---

## Ejecución

Una vez instaladas las dependencias:

1.  Asegúrate de que el **Backend (NestJS)** esté corriendo.
2.  Inicia el servidor de desarrollo del frontend:

`ng serve`


3.  Abre tu navegador en: **`http://localhost:4200`**

---

## Credenciales de Prueba

El sistema cuenta con control de roles (RBAC). Puedes usar los siguientes usuarios preconfigurados para probar las diferentes funcionalidades:

| Rol | Email | Contraseña | Permisos Principales |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `123456` | Gestión total (Usuarios, Asignaturas, Horarios). |
| **Profesor** | `maria@example.com` | `123456` | Gestión de Asignaturas y Horarios. Ver Usuarios. |
| **Estudiante** | `juan@example.com` | `123456` | Solo lectura de horarios propios y calendario visual. |

---

## Funcionalidades Clave

1.  **Autenticación:** Login seguro con manejo de JWT y Guards para proteger rutas.
2.  **Gestión de Usuarios:** CRUD completo (Solo Admin).
3.  **Gestión de Asignaturas:** CRUD completo con validaciones.
4.  **Gestión de Horarios:**
    *   Creación de clases con validación de hora inicio/fin.
    *   **Validación de Solapamiento:** El sistema impide guardar si el usuario ya tiene una clase en el mismo día y rango de horas.
    *   **Calendario Visual:** Vista gráfica semanal de las clases.

---

## Solución de Problemas Comunes

-   **Error "Cannot find module..."**: Ejecuta `npm install --legacy-peer-deps`.
-   **Iconos no aparecen**: Verifica que `node_modules/primeicons` esté instalado.
-   **Error de conexión (API)**: Asegúrate de que el backend en NestJS esté corriendo en el puerto 3000 y que la base de datos MySQL esté activa.
