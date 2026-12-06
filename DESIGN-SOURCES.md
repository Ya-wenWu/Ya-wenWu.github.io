# Visual design references

This portfolio's visual direction is an original adaptation for Ya-wen Wu's personal, non-commercial engineering portfolio.

## VibeFather reference

- Template: [Isometric 3D Room Portfolio](https://vibefather.ai/templates/isometric-3d-room-portfolio)
- Source repository: [liyupi/awesome-vibe-coding-websites](https://github.com/liyupi/awesome-vibe-coding-websites/tree/main/templates/isometric-3d-room-portfolio)
- Design specification: [DESIGN.md](https://github.com/liyupi/awesome-vibe-coding-websites/blob/main/templates/isometric-3d-room-portfolio/DESIGN.md)
- Adapted elements: soft rounded surfaces, layered depth, restrained hover lift, gentle gradients, generous spacing, and reduced-motion guidance.
- License: CC BY-NC 4.0. This reference is used for a personal, non-commercial portfolio. The source design's original palette includes additional colors; this implementation deliberately replaces it with the site's requested sky-blue, pastel-pink, light-gray, and black palette.

## Site-specific design decisions

- Sky blue: `#BFE8FB`, with a stronger blue `#75C7E8`.
- Pastel pink: `#FFD9E6`, with a stronger pink `#F4AECA`.
- Light gray page background: `#F4F6F8`.
- White card surfaces: `#FFFFFF`.
- Primary text: `#17191D`; secondary text: `#626B76`.
- CSS-only 3D depth: perspective, translateZ, subtle rotateX/rotateY, layered shadows, and hover elevation. No Three.js dependency is added.
- Responsive layouts simplify 3D hover behavior on touch screens and honor `prefers-reduced-motion`.

The page content and existing navigation remain the site's own. No VibeFather demo source code, images, logos, or template assets are copied into this repository.
