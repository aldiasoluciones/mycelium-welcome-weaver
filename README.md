# Mycelium Welcome Weaver

Construir el segundo cerebro interactivo para el onboarding en Mycelium (reto Hackathon 30x).

Objetivo y Requisitos:
1. Asistente interactivo, vivaz y con personalidad (estilo Siri / Alexa):
- Interacción tanto por voz (usando Web Speech Recognition y Speech Synthesis) como por chat interactivo.
- Esfera / onda de sonido orgánica animada con pulsaciones bioluminiscentes cuando escucha o habla.
- Buen sentido del humor, vivaz y enérgico, nutrido de la cultura de Mycelium (metáforas del micelio, la red subterránea que conecta el bosque, y el equipo de agentes como Myko, Maitake, Celia, Truffle, Spore).
- Determinista y sin alucinaciones: las respuestas sobre la empresa se basan estrictamente en la información de la organización citando manual, versión y autor. Si algo no está documentado, lo reconoce con gracia y conecta con la persona o rol adecuado.

2. Contenido pre-cargado de Mycelium (Librerías y Ground Truth):
- Directorio de Roles de la compañía:
  * Adelaida Diaz-Roa (Co-Founder & CEO: visión, arquitectura, cultura, ai-brain-starter).
  * Nelly Ortiz (Co-Founder & Brand/Product: estrategia empresarial, sistema de personajes miceliales, alianzas).
  * Roles clave de ingeniería, producto, ventas (Truffle), marketing (Spore), operaciones y soporte.
  * Para cada rol: qué hace, responsabilidades, entregables, herramientas y cómo colaborar con él/ella.
- Hoja de Ruta (Roadmap): Hitos estratégicos, fases de onboarding del nuevo empleado (Día 1, Semana 1, Mes 1) y próximos lanzamientos.
- Vault de Manuales y SOPs:
  * Cultura Mycelium y principios de trabajo ('This is what Tuesday feels like', 'Vault as ground truth', linaje de reglas bi-temporal).
  * Manual de herramientas (Claude Code, MCPs de Google Workspace, WhatsApp, Instagram).
  * Guía de seguridad y ética de datos.

3. Ventaja Inmerecida (Unfair Advantage) y Funcionalidades Dinámicas:
- Simulador Interactivo de Roles (Role Play / Sparring): El nuevo integrante puede practicar escenarios reales de su puesto con Myko (ej. cómo atender a un cliente enterprise, cómo resolver un bloqueo técnico o documentar una regla). Myko le da feedback inmediato con humor y precisión.
- Radar de Vacíos de Información: Detecta preguntas frecuentes que aún no están en los manuales e invita a crear la nota o contactar al referente.
- Memoria Viva y Actualización Inmediata:
  * Panel para agregar o editar manuales, roles o notas de experiencia.
  * Al guardar cualquier cambio en el sistema, la base de datos se actualiza al instante y el asistente lo conoce de inmediato en la siguiente consulta, registrando la memoria histórica (autor, fecha y motivo del cambio).

4. Estructura y Navegación (estilo apps de Al Día):
- Barra lateral organizada:
  * Asistente Vivaz (Myko Voice & Chat Hub con selector de rol/modo y control de humor).
  * Directorio de Roles (Vista de red / tarjetas interactivas de personas y roles).
  * Hoja de Ruta y Onboarding (Checklist de bienvenida, hitos interactivos y barra de progreso).
  * Vault de Documentación y Manuales (Buscador, lector de markdown, editor en vivo con guardado inmediato).
  * Simulador de Práctica de Rol (Módulos interactivos de entrenamiento).
  * Bitácora de Memoria y Cambios (Historial de actualizaciones).
- Dashboard con métricas de onboarding completado.

5. Branding e Identidad Visual de Mycelium:
- Paleta oscura orgánica de alta gama: fondo bosque profundo / tierra (#0B100D, #121A15, #1B2720), acentos miceliales claros (#F4F1EA), esporas bioluminiscentes (#4E8752, #E8A854, #73BA9B).
- Tipografía refinada y moderna con toques editoriales.
- Microinteracciones suaves y fluidas.
- Totalmente funcional como demo en vivo, sin placeholders rotos.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mycelium-welcome-weaver.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0c143c48-f004-4ac3-9b87-f9ef9e046f73).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
