# Panel de Obras (React)

[![Tests y publicación](https://github.com/THEAce-17/panel-obras-react/actions/workflows/pages.yml/badge.svg)](https://github.com/THEAce-17/panel-obras-react/actions/workflows/pages.yml)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-15%20tests-6E9F18?logo=vitest&logoColor=white)
![Licencia](https://img.shields.io/badge/licencia-MIT-green)

**[Abrir el panel en línea](https://theace-17.github.io/panel-obras-react/)**: entra con el botón **"Probar con la cuenta demo"**.

Frontend en **React** para gestionar obras de construcción: registrar losas, muros, pilares, vigas y fundaciones, y obtener el volumen de hormigón, la superficie de moldaje y el presupuesto. Todos los datos y cálculos vienen de mi **[API REST en Django](https://github.com/THEAce-17/api-cubicacion-moldajes)**, publicada en Render.

![Detalle de una obra](docs/captura.png)

## Qué demuestra este proyecto

- **Consumo de una API REST real** con autenticación **JWT**: inicio de sesión, registro y renovación automática del token cuando vence.
- **Rutas protegidas** con React Router: sin sesión, redirige al login y después vuelve a la página que pedías.
- **CRUD completo**: crear, editar y eliminar obras y elementos.
- **Estado y contexto**: `AuthContext` para la sesión y hooks (`useState`, `useEffect`, `useCallback`).
- **Validación de formularios** antes de llamar a la API (acepta coma o punto decimal) y errores de la API traducidos al español.
- **Experiencia real con servidor gratuito**: aviso cuando el servidor está "despertando".
- **Tests** con Vitest y Testing Library (cliente HTTP con `fetch` simulado, componentes y formato).
- **CI/CD**: GitHub Actions corre los tests, compila y publica en GitHub Pages en cada `push`.

## Arquitectura

```
┌──────────────────────────┐   HTTPS + JWT   ┌──────────────────────────────┐
│  Panel React (este repo) │ ──────────────► │  API REST Django (Render)    │
│  GitHub Pages            │ ◄────────────── │  /api/obras, /api/elementos… │
└──────────────────────────┘      JSON       └──────────────────────────────┘
```

## Tecnologías

| Uso | Herramienta |
|-----|-------------|
| Interfaz | React 18, React Router 6 |
| Build | Vite 5 |
| Tests | Vitest, Testing Library, jsdom |
| Backend | [API Cubicación y Moldajes](https://github.com/THEAce-17/api-cubicacion-moldajes) (Django REST Framework) |
| Publicación | GitHub Actions + GitHub Pages |

## Uso local

**Windows (doble clic):**

1. `instalar.bat`: instala Node.js si falta (con winget) y las dependencias.
2. `ejecutar.bat`: abre el panel en `http://localhost:5173/panel-obras-react/`.
3. `ejecutar_tests.bat`: corre los tests.

**Cualquier sistema:**

```bash
git clone https://github.com/THEAce-17/panel-obras-react.git
cd panel-obras-react
npm install
npm run dev      # servidor de desarrollo
npm test         # tests
```

Por defecto usa la API publicada. Para usar la API en tu PC, copia `.env.example` como `.env` y cambia `VITE_API_URL`.

## Estructura

```
src/
├── api/cliente.js          # fetch + JWT + renovación de token
├── context/AuthContext.jsx # sesión del usuario
├── components/             # Layout, RutaPrivada, FormElemento, Resumen, Cargando…
├── pages/                  # Login, Registro, Obras, ObraDetalle, CalculoRapido
├── utils/                  # formato chileno (CLP, decimales) y tipos de elemento
└── styles.css
tests/                      # Vitest + Testing Library
```

## Autor

**Jairo Contreras**: estudiante de Analista Programador (INACAP Temuco), con experiencia como maestro y supervisor de moldajes en edificación.

GitHub: [@THEAce-17](https://github.com/THEAce-17)

## Licencia

MIT. Ver [LICENSE](LICENSE).
