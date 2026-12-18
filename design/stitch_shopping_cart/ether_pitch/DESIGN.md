# Design System Document

## 1. Creative North Star: The Synthetic Stadium
This design system is built upon the concept of **"The Synthetic Stadium."** We are moving away from traditional e-commerce layouts toward a "Digital Surrealist" environment. Imagine a high-end, clinical laboratory where rare sports artifacts are suspended in pressurized glass chambers. 

The aesthetic breaks the standard "grid-of-cards" template by utilizing **intentional asymmetry, hyper-fine linework, and luminous depth.** We treat each football card not as a thumbnail, but as a digital relic. The interface should feel like a premium HUD (Heads-Up Display) inside a futuristic scouting facility—clinical, immersive, and uncompromisingly bold.

---

## 2. Color & Atmospheric Theory
Our palette is rooted in the void of deep space, punctuated by high-frequency laboratory light.

### Palette Application
*   **The Void (Background):** Use `surface` (#121414) as the base. It is not pure black; it is a charcoal depth that allows for "bottomless" layering.
*   **The Pulse (Primary):** `primary-container` (#00D1A0) is our "Live" signal. Use it for critical action states and interactive glows.
*   **The Ghost (Neutral):** `on-surface-variant` and `outline-variant` provide the clinical, low-contrast data labels that make the vibrant elements pop.

### The "No-Line" Rule (Sectioning)
Standard 1px solid borders for sectioning are strictly prohibited. Layout boundaries must be defined solely through:
1.  **Background Shifts:** Transition from `surface` to `surface-container-low` to define a new content zone.
2.  **Luminous Separation:** Use a subtle `primary` glow (5-10% opacity) behind a container to suggest its boundary.

### Surface Hierarchy & Glassmorphism
We do not use flat containers. Every "box" is a sheet of synthetic glass.
*   **The Glass Rule:** All containers must use a combination of `surface-container` (at 40-60% opacity) and a `backdrop-filter: blur(20px)`.
*   **Nesting:** To create depth, an inner card (using `surface-container-high`) should sit atop a section (using `surface-container-low`). This "staggered transparency" creates a sense of physical thickness in the UI.

---

## 3. Typography: Athletic Precision
The typography is a dialogue between the raw energy of the pitch and the precision of a data terminal.

*   **Display & Headlines (Lexend):** These are your "Sporty" anchors. Use `display-lg` for hero stats and `headline-md` for card titles. These should be set with tight letter-spacing (-2%) to feel aggressive and authoritative.
*   **Body & Titles (Manrope):** The workhorse. Manrope provides a clean, premium editorial feel for descriptions and marketplace details.
*   **Labels & Utility (Space Grotesk):** This is our "Clinical" font. Use `label-md` for serial numbers, mint grades, and technical specs. It should always be uppercase with slight letter-spacing (+5%) to mimic a high-tech readout.

---

## 4. Elevation & Depth: The Floating Relic
We avoid traditional drop shadows. We create lift through light and refraction.

*   **The Layering Principle:** Depth is achieved by "stacking" transparency. A `surface-container-highest` element should feel closer to the user than a `surface-container-low` element.
*   **The Ghost Border:** While solid borders are banned for sectioning, we use a "Ghost Border" for card containers. Use `outline-variant` at 20% opacity. This 1px "micro-border" mimics the catch-light on the edge of a pane of glass.
*   **Luminous Underglow:** For featured cards or primary CTAs, apply a radial gradient *behind* the element using `primary` at 15% opacity. This makes the component feel like it is powered by an internal light source.

---

## 5. Components

### Buttons (The Kinetic Trigger)
*   **Primary:** A solid fill of `primary-container`. Typography should be `label-md` in `on-primary`. No border.
*   **Secondary (Glass Action):** A `surface-container-highest` fill at 50% opacity with a 1px `outline` border.
*   **States:** On hover, the primary button should emit a 20px blur glow of its own color.

### The "Relic" Card (Marketplace Card)
*   **Structure:** No dividers. Use `title-sm` for the player name and `label-sm` for the "Mint Grade."
*   **Separation:** Content inside the card is separated by `1.5rem` of vertical white space or a slight shift in background opacity (e.g., the "Price" footer area uses a 10% lighter glass tint).
*   **Interaction:** On hover, the 1px "Ghost Border" increases from 20% to 60% opacity.

### Inputs & Search
*   **Field:** Background must be `surface-container-lowest` (near-black). 
*   **Indicator:** Instead of a full border, use a 2px bottom-border of `primary` only when the field is focused.
*   **Typography:** User input should be `body-md` in `on-surface`.

### Chips (Data Tags)
*   **Style:** Pill-shaped (`full` roundedness).
*   **Visual:** `surface-container-high` background with `label-sm` text. Use these for player positions (e.g., "QB", "WR") or set names.

---

## 6. Do’s and Don’ts

### Do:
*   **Embrace Asymmetry:** Let a hero image bleed off the right edge of the grid.
*   **Use Subtle Gradients:** Use a `surface` to `surface-container-high` linear gradient (top to bottom) for long scrolling pages to prevent visual fatigue.
*   **Prioritize Readability:** Ensure `primary` text is only used for accents or high-importance data; use `on-surface` for long-form reading.

### Don’t:
*   **No Solid Dividers:** Never use a `<hr>` or a solid 1px line to separate list items. Use space or tonal shifts.
*   **No Heavy Shadows:** Never use `#000000` at 50% opacity for shadows. It muddies the surrealist "glass" effect.
*   **No Standard Grids:** Avoid perfectly even 4x4 grids. Vary the card sizes or stagger the columns to create a "Curated Gallery" feel.