```markdown
# Design System Document: Clinical Editorial

## 1. Overview & Creative North Star
**Creative North Star: "The Sterile Atelier"**

This design system is a sophisticated fusion of pharmaceutical precision and high-end editorial aesthetics. We are moving beyond the generic "wellness" look to create a digital apothecary that feels like a laboratory curated by a gallery director. 

The core of this system is the **"Box-Per-Square"** layout—a rigid, modular grid inspired by specimen drawers and clinical charts. However, we break the monotony of this grid through **intentional asymmetry** and **frosted depth**. While the environment is "Clinical," the experience must feel "Editorial" through generous whitespace, high-contrast typography scales, and glassmorphism that suggests a premium, tactile quality.

---

## 2. Colors & Surface Philosophy
The palette is rooted in a "Medical-Grade Green" (#009688) paired with a spectrum of clinical whites and greys.

### Surface Hierarchy & Nesting
To achieve the "Clinical Editorial" look, we move away from flat layouts. The UI is treated as a series of physical layers:
- **Base Layer:** `surface` (#f8f9fa). This is your sterile canvas.
- **Sectioning:** Use `surface_container_low` (#f3f4f5) for large, boxed sections.
- **Interactive Elements:** Use `surface_container_lowest` (#ffffff) for cards or inputs that need to "pop" from the section.

### The "No-Line" & "Ghost Border" Rules
- **Prohibit 1px solid high-contrast borders.** Separation is achieved through background shifts.
- **The Ghost Border:** For glassmorphism effects, use `outline_variant` at 20% opacity. This creates a "specimen slide" edge that is felt rather than seen.
- **Glassmorphism:** Use `surface_container_lowest` with an 80% alpha and a `backdrop-filter: blur(12px)`. This is reserved for floating navigation, modal overlays, and product detail panels.

### Signature Gradients
For primary CTAs and hero highlights, utilize a subtle linear gradient:
- `primary` (#00685e) to `primary_container` (#008377). This adds a "surgical-steel" sheen and depth to the medical green.

---

## 3. Typography
We use **Plus Jakarta Sans** exclusively. Its geometric clarity reinforces the clinical theme while its modern proportions feel high-end.

*   **Display (The Editorial Hook):** Use `display-lg` (3.5rem) with `-0.04em` letter spacing. This should be used sparingly for hero statements, often overlapping two grid boxes to break the rigid layout.
*   **Headlines (The Taxonomy):** `headline-md` (1.75rem) should be used for section titles. Ensure they are always paired with a `label-sm` "Index Number" (e.g., 01, 02) to mimic archival filing.
*   **Body (The Prescription):** `body-md` (0.875rem) with a generous line height (1.6) for readability.
*   **Labels (The Data):** `label-md` and `label-sm` are your workhorses for technical specifications, dosage info, and botanical origins.

---

## 4. Elevation & Depth
In a pure white clinical environment, traditional shadows are too "dirty." We use **Tonal Layering** and **Ambient Light**.

*   **Layering Principle:** Stacking is the primary driver of hierarchy. A `surface_container_lowest` box sitting on a `surface_container_low` background creates a natural, soft lift.
*   **Ambient Shadows:** If a floating effect is required (e.g., a dropdown), use a shadow with a 40px blur, 0px offset, and 4% opacity using `on_surface`. It should look like a soft glow of light, not a shadow.
*   **The Frosted Pane:** Glassmorphism components should always have the "Ghost Border" (1px white/light-grey at low opacity) to define the edge against the white background.

---

## 5. Components

### Buttons
*   **Primary:** Gradient of `primary` to `primary_container`. 0px border radius (sharp corners). All caps `label-md` text.
*   **Secondary:** `surface_container_lowest` with a 1px `outline_variant` (20% opacity). Frosted glass effect.
*   **Tertiary:** Text-only `primary` color with a 1px underline that appears on hover.

### The "Specimen Card"
*   **Structure:** No dividers. Use `spacing-6` (2rem) of vertical whitespace between sections.
*   **Background:** `surface_container_lowest` with a "Ghost Border."
*   **Content:** A high-resolution, isolated product shot (transparent PNG) that slightly breaks the top boundary of the card.

### Input Fields
*   **Default:** `surface_container_low` background, 0px radius, bottom-only border using `outline_variant`.
*   **Focus State:** Border changes to `primary` (2px).
*   **Label:** Always `label-sm` placed above the field in `on_surface_variant`.

### Technical Chips
*   **Style:** `surface_container_high` background, `0px` radius. Use for "Vegan," "Organic," or "Clinical Strength" tags. Text should be `label-sm` in `on_secondary_container`.

---

## 6. Do’s and Don’ts

### Do
*   **Do** use the "box-per-square" grid to align everything, but allow high-quality imagery to "bleed" across boundaries occasionally.
*   **Do** maintain 0px corner radius across all elements to reinforce the surgical/clinical precision.
*   **Do** use `primary` (#009688) as a surgical highlight—for icons, active states, and critical data points only.

### Don’t
*   **Don’t** use rounded corners (`0px` is the absolute rule).
*   **Don’t** use black (#000000). Use `on_surface` (#191c1d) for text to maintain a sophisticated, soft-black look.
*   **Don’t** use divider lines to separate list items. Use tonal shifts in background color (`surface_container_low` vs `surface_container_high`) or white space.
*   **Don’t** clutter the grid. If a box has no clinical purpose, leave it as empty `surface` whitespace. Space is a luxury in editorial design.