# Frontend

Este frontend React/Vite consume los datos del backend Spring Boot.
No se conecta directo a MySQL/XAMPP; todas las operaciones pasan por la API en `http://127.0.0.1:8080`.

En desarrollo, Vite puede enrutar `/api` al backend local.
Si necesitas cambiar la URL, define `VITE_API_URL` en un archivo `.env` dentro de `frontend/`.
