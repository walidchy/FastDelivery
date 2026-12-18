# Interface conventions

The web shell uses locally served Manrope, Lucide and Tailwind. Theme variables in apps/web/app/globals.css set surfaces, outlines and foregrounds. Use navy for headings, blue for primary actions, orange for the logistics illustration and green with a checkmark for verified availability. A text label and icon accompany each state. Unknown is distinct from unavailable.

Use the shared Button variants for primary and secondary actions. The Badge component adapts shadcn/ui to three status variants. Preserve visible keyboard focus, the live status region and system reduced-motion settings. Status changes must never rely solely on animation. Keep action names in lib/messages.ts. Language and theme apply for the current page session.

At compact widths the illustration moves below the action and descriptions are condensed to labeled rows. Inspect at 360, 768 and 1280 pixels. Verify keyboard traversal through language, theme and refresh, then repeat with an offline API. Forms, charts, customer navigation and staff tables belong to their first working workflows.
