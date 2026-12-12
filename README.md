# Job Tracker

Tablero kanban para llevar el control de postulaciones de empleo. Arrastrás cada postulación entre columnas (Por postular, Postulado, Entrevista, Oferta, Rechazado) y el estado se guarda en la base de datos.

Proyecto personal de portafolio, construido de punta a punta: base de datos, API y aplicación web.

## Capturas

![Tablero con las cinco columnas](docs/tablero.png)

![Guardando una postulación con spinner y check](docs/guardando.png)

![Ventana de confirmación para eliminar](docs/eliminar.png)

## Funcionalidades

- Crear, editar y eliminar postulaciones, con validación de campos.
- Tablero kanban con arrastrar y soltar entre columnas.
- Búsqueda en vivo por empresa, puesto o notas.
- Ventana propia de confirmación para eliminar, con indicador de carga y confirmación animada.
- Si el servidor falla al mover o guardar, la pantalla se revierte y avisa del error.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | Angular, TypeScript, Angular CDK (drag and drop), SCSS |
| Backend | ASP.NET Core 8 (Web API), Entity Framework Core |
| Base de datos | PostgreSQL 16 en Docker |

## Cómo correrlo

**Requisitos:** Git, Node.js (LTS), .NET SDK 8, Docker Desktop y Angular CLI (`npm install -g @angular/cli`).

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/EstivenQR/job-tracker.git
   cd job-tracker
   ```

2. Levantar la base de datos (queda en el puerto 5433):

   ```bash
   docker compose up -d
   ```

3. Crear las tablas y arrancar la API:

   ```bash
   cd api
   dotnet ef database update
   dotnet run
   ```

   La API muestra en consola el puerto donde escucha. Swagger está disponible en `/swagger`.

4. En otra terminal, arrancar la aplicación web:

   ```bash
   cd web
   npm install
   ng serve
   ```

5. Abrir `http://localhost:4200`.

> Si el puerto de tu API es distinto de `5096`, cambialo en `web/src/app/services/application-api.ts`.

## Endpoints de la API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/applications` | Lista postulaciones (filtro opcional `?status=Applied`) |
| GET | `/api/applications/{id}` | Obtiene una postulación |
| POST | `/api/applications` | Crea una postulación |
| PUT | `/api/applications/{id}` | Actualiza una postulación |
| PATCH | `/api/applications/{id}/status` | Cambia solo el estado |
| DELETE | `/api/applications/{id}` | Elimina una postulación |

## Decisiones técnicas

- **DTOs separados del modelo:** la API recibe un objeto de solicitud distinto de la entidad, para que un cliente no pueda enviar campos que genera el servidor, como `Id` o `CreatedAt`.
- **Estado guardado como texto:** el enum se persiste como `"Applied"` y no como número, para que la base sea legible.
- **Una sola fuente de verdad en el frontend:** la lista completa vive en una señal y las columnas y los resultados de búsqueda se derivan de ella con `computed`.
- **Actualización optimista:** al arrastrar una tarjeta, la pantalla cambia al instante y la petición va por detrás. Si falla, se revierte.
- **Peticiones HTTP encapsuladas en un servicio** de Angular, aparte de los componentes.

## Próximos pasos

- [ ] Autenticación con JWT (cada usuario ve solo sus postulaciones)
- [ ] Dashboard con estadísticas
- [ ] Dockerizar la API y la web, e integración continua con GitHub Actions
- [ ] Despliegue público

## Autor

[Tu nombre] · [LinkedIn](https://www.linkedin.com/) · [GitHub](https://github.com/EstivenQR)