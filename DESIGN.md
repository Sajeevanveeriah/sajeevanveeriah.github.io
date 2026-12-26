# Engineering portfolio design reference

Updated 26 December 2026. Keep this reference in step with the components and CSS. Package versions live in `package.json` and `package-lock.json`.

## Introduction and project navigation

- Lead with Sajeevan Veeriah, the public engineering title, location, current work and direct access to the resume and selected projects.
- `src/components/RoverPlate.tsx` draws a rover concept in parallel projection. It is an illustration, not a manufacturing drawing or a photograph. The linked case study sets out the actual test conditions. A native checkbox changes the assembly view without requiring JavaScript.
- Keep three project previews on the home page. The full collection uses compact rows with a title link and an independent dossier control. The searchable Work page gives case studies larger images and lists shorter records by discipline.
- Keep the browser simulations separate from evidence about the hardware. The robotics lab sits after the selected work and research. The reel opens on request.
- Show content immediately. No text scrambling, staggered reveals or dependence on scroll events to make links visible.

## Style sources

| File | Responsibility |
| --- | --- |
| `src/app/globals.css` | Theme tokens, navigation, headings, catalogue, articles, forms and shared layout |
| `src/app/portfolio.css` | Introductory spread, assembly states, selected projects and compact project rows |
| `src/app/robotics.css` | Lab, video, dossier drawer, systems bus, queue simulation and learning plan |
| `src/app/figures.css` | Diagrams and technical figures |

## Type, colour and layout

Archivo is self-hosted at weights 400, 600 and 800. Use the heaviest face for the name and page titles, regular text for reading and the system monospace stack for figure annotations, disciplines and measurements.

| Role | Light | Dark |
| --- | --- | --- |
| Page | #FFFFFF | #091320 |
| Text | #0F1E33 | #EEF1F6 |
| Secondary text | #56657A | #A9B6C9 |
| Surface | #F4F6F9 | #0F1E33 |
| Accent text | #855800 | #F5B700 |

Pair Volt Amber (#F5B700) fills with Night Navy (#0F1E33) text. Keep the monogram in `public/assets/image/20261017-Voltwyn-Monogram-Rev00.webp`, the favicon and the services lockup unchanged.

The content width is capped at 1200px. Gutters range from 16px to 48px. The mobile menu replaces the full navigation at 1024px. At 800px and below, the introductory copy comes before the illustration and projects stack. The narrowest layout omits the two leader labels but keeps the SVG title. Controls use a 6px radius and at least 44px target height.

## Behaviour checks

Use the system colour scheme initially. The header toggle and footer selector share the preference. Respect reduced motion for both assembly states and all simulations. Use the 16:9 frames with contain sizing and static posters for video. Check the rover toggle using Space, the project links and the dossier focus return. Test light, dark and no-script routes with `npm run qa:browser` after a production build.
