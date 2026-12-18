# Design System Specification: Clinical-Surrealism

## 1. Overview & Creative North Star
**The Creative North Star: "The Ethereal Laboratory"**

This design system rejects the "flat and heavy" aesthetic of traditional medical applications in favor of a "Clinical-Surrealist" experience. We are moving away from rigid, boxed-in layouts toward a feeling of suspension and light. The UI should feel like a high-tech diagnostic HUD projected onto sheets of precision-cut frosted glass. 

To break the "template" look, we employ **intentional asymmetry**—large display typography offset against compact, data-dense modules. By utilizing high-contrast typography scales and overlapping glass surfaces, we create a sense of three-dimensional depth that feels futuristic yet profoundly clean and professional.

---

## 2. Colors
Our palette is anchored by deep, obsidian neutrals that allow our "Frosted White" glass and "Medical-Grade Green" to resonate with clinical authority.

### Palette Roles
- **Primary Highlights (`#44EEBB` / `#00D1A0`):** Used exclusively for high-priority actions, active prescription statuses, and critical medical data points.
- **The Glass Surface (`#FFFFFF` at 5%–15% opacity):** This is the core of our identity. It is used for all card containers to create the "frosted" look.
- **The Void (`#101413`):** Our background color. It provides the necessary contrast to make white glass elements feel luminous.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders for sectioning. 
Structure must be defined through:
1. **Background Tonal Shifts:** Placing a `surface-container-low` component on a `surface` background.
2. **Backdrop Blurs:** Using the `blur(20px)` effect to create a boundary through refraction rather than a stroke.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. 
- **Base:** `surface` (#101413).
- **Secondary Tier:** `surface-container-low` (#181C1B) for large content areas.
- **Active Glass:** For floating cards, use `#FFFFFF` at 10% opacity with a heavy backdrop blur. Nested elements within these cards should use a slightly higher opacity (15%) or the `surface-container-highest` token to denote "inner" importance.

---

## 3. Typography: Plus Jakarta Sans
We use **Plus Jakarta Sans** for its geometric clarity and modern "tech" feel. 

- **Display (Lg/Md):** Used for "Surrealist" hero moments—large dosage numbers or welcome greetings. Use `-0.02em` letter spacing to feel premium and tight.
- **Headlines:** Clean, professional, and authoritative. Used for section titles (e.g., "Active Medications").
- **Body (Md/Sm):** Optimized for readability in clinical contexts. Use `on-surface-variant` (`#BACAC1`) for secondary body text to reduce eye strain.
- **Labels:** Micro-copy for timestamps, dosage units, and metadata.

**Hierarchy Note:** Always pair a `display-md` value with a `label-md` value in close proximity to create the signature "Editorial" contrast that separates this system from generic dashboards.

---

## 4. Elevation & Depth
Depth is not a shadow; it is a state of light.

- **The Layering Principle:** Achieve lift by stacking. A `surface-container-lowest` card sitting on a `surface-container-low` section creates a natural, soft recession without a single shadow.
- **Ambient Shadows:** For high-priority floating elements (like a prescription "Order" modal), use an ultra-diffused shadow: `box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4)`. The shadow must feel like it is part of the environment, not an outline.
- **The "Ghost Border" Fallback:** If a container requires definition against a similar tone, use the `outline-variant` token at **15% opacity**.
- **Glassmorphism Implementation:** 
  - **Background:** `rgba(255, 255, 255, 0.08)`
  - **Blur:** `backdrop-filter: blur(24px)`
  - **Border:** `1px solid rgba(255, 255, 255, 0.1)` (The only exception to the No-Line rule, used to catch "light" on the edge of the glass).

---

## 5. Components

### Buttons
- **Primary:** `primary_container` (#00D1A0) background with `on_primary` (#003829) text. Shape: `full` (pill). 
- **Secondary (Glass Button):** Frosted glass background (15% white) with `primary` (#44EEBB) text.
- **Tertiary:** Text-only using `primary` color with a subtle hover glow.

### Input Fields
- **Clinical Inputs:** Backgrounds should be `surface-container-highest`. No borders. When focused, the element should transition to a subtle `primary` glow (8% opacity) and a `primary` indicator line (2px) at the bottom.

### Cards & Lists
- **The "Breath" Rule:** Forbid divider lines between list items. Use the **Spacing Scale (4 / 1.4rem)** to separate medication items. 
- **Visual Separation:** Use a subtle background shift to `surface-container-low` on hover to indicate interactivity.

### Prescription Chips
- Use `tertiary_container` (#FFA359) for warning-state medications (e.g., "Refill Soon") and `primary` for active states. Chips should be semi-transparent to maintain the glass aesthetic.

---

## 6. Do's and Don'ts

### Do:
- **Use "Breathing Room":** Leverage the `spacing-12` and `spacing-16` values for top-level margins to maintain the "Airy" feel.
- **Embrace Asymmetry:** Align a "Headline-Lg" to the left while keeping a "CTA" floating in a glass card on the right.
- **Layer Glass:** Let images or colorful gradients (using the `primary` to `primary-container` transition) sit *behind* your glass cards to show off the backdrop-blur effect.

### Don't:
- **Don't use pure black:** Never use `#000000`. Use the `surface` token (#101413) to keep the "Clinical" softness.
- **Don't use 100% Opaque Borders:** This destroys the "Clinical-Surrealist" vibe. If it’s not glass or a background shift, it shouldn't be there.
- **Don't Crowd the Glass:** Each glass card should have a single clear purpose. If the card feels "heavy," increase the `spacing` and reduce the number of elements.