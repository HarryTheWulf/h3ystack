# Design guide

## Tokens and components

* Use Tailwind v4 semantic tokens from `resources/css/app.css`: `background` and `foreground` for the page, `card` for grouped content, `primary` for emphasis, `muted` for secondary content, `destructive` for errors, and `border`, `input` and `ring` for boundaries and focus. Add new semantic colours in both themes rather than hard-coding palette colours in components. Dark mode follows the OS.
* Use the shadcn/ui configuration in `components.json` for Base UI primitives and keep copied components in `resources/js/components/ui/`. Use the shared `cn()` helper to merge utility classes.

## Pages and forms

* Give each page a clear heading and one main landmark. Keep layout and spacing consistent. Start with a single column, then add columns where the content has room.
* Use native links for navigation and native buttons for actions. Provide visible labels and focus styles, and keep controls comfortably tappable on small screens. Hide decorative icons from assistive technology; give icon-only controls an accessible name.
* Keep field errors beside their controls, announce asynchronous status as text, and distinguish empty, loading and error states. Do not rely on colour alone to convey state.
* Verify keyboard operation and check both colour schemes and narrow viewports. Cover user flows with Playwright and accessibility checks with axe.
