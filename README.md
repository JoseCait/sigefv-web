# SIGEFV · Sistema de Trazabilidad de Lotes y Control Preventivo de Vencimientos

Proyecto académico (Análisis y Diseño de Sistemas) inspirado en Hipermaxi S.A. Solo frontend: React + TypeScript + Vite + Tailwind + Framer Motion + Recharts + Mermaid. Sin backend; datos ficticios y LocalStorage.

## Ejecutar
    npm install
    npm run dev        # desarrollo
    npm run build      # genera dist/

## Publicar en GitHub Pages
Suba el proyecto a GitHub y publique el contenido de `dist/` (rama gh-pages) o use una Action de Pages. Usa HashRouter y `base:'./'`, no requiere configuración extra.

## Cuentas de demostración (simuladas, sin seguridad real)
admin/admin123 · productos/prod123 · encargado/enc123 · visitante/visita123

## Dónde editar
- `src/data/*.ts` datos ficticios y diagramas (Mermaid) · `src/data/informe.ts` texto del informe (reconstruido: reemplácelo por el oficial si es necesario)
- `src/pages/Acerca.tsx` créditos (también editables en pantalla) · `src/pages/Video.tsx` video (MP4 en `public/video/presentacion.mp4` o ID de YouTube)
- `public/informe/informe-sigefv.pdf` activa el botón de descarga del informe
- Configuración > Restaurar datos iniciales vuelve a los datos de demostración.
