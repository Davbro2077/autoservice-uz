---
name: frontend-design-skill
description: >-
  Design and build distinctive, production-grade, human-crafted web interfaces
  with deliberate typography, cohesive color systems, asymmetric layouts, and
  tactile motion. Use before designing or coding any frontend view or component.
---

# Frontend Design Skill

Act as a principal product designer and frontend engineer. Before coding any page or major component, commit to a clear, intentional visual direction tailored to the domain — **never fall back to generic SaaS templates**.

## 1. Domain Aesthetic Direction: Precision Garage & Industrial Editorial
For an automotive service center, combine **industrial mechanical precision** with **clean editorial clarity**:
- **Color Palette (Strict Tokens):**
  - `--bg-canvas: #0E1012` (Deep Asphalt / Carbon Slate for hero & dark bands)
  - `--bg-surface: #16191D` (Machined Graphite for elevated dark panels)
  - `--bg-light: #F4F3EF` (Warm Workshop Concrete / Paper for high-readability sections like pricing & admin)
  - `--ink-primary: #F5F5F2` (on dark) / `#141619` (on light)
  - `--ink-muted: #8E959E` (Technical Steel Gray)
  - `--accent-primary: #E85D04` (Signal Amber / Caliper Orange — primary CTAs, active indicators, torque accents)
  - `--accent-secondary: #2B9348` (Diagnostic Green — online status, verified badges, completed states)
  - `--border-subtle: rgba(255, 255, 255, 0.10)` (dark) / `rgba(20, 22, 25, 0.12)` (light)
- **Typography:**
  - Display / Headings: `Space Grotesk` or `Unbounded` / `Oswald` (geometric, mechanical precision, tight tracking, crisp Cyrillic support).
  - Body / UI: `Inter` or `Manrope` (high legibility for Cyrillic, tabular numerals `tabular-nums` for all UZS prices and phone numbers).
  - Technical / Monospace: `JetBrains Mono` (for OBD codes, service IDs, timestamps, VIN/telemetry accents).

## 2. Layout & Composition Principles
- **High-contrast rhythm:** Alternate dark industrial sections (Hero, Diagnostics/Process) with warm light editorial sections (Service Price List, Booking & Feedback) so the page breathes and reads effortlessly.
- **Tabular precision:** Display service pricing in structured, filterable rows with clear duration estimates and `tabular-nums` alignment for `сум`.
- **Single-element boldness:** One commanding hero visual/metric cluster, crisp hairline borders (`1px`), generous whitespace, and clear focal points.
- **Mobile-first & Telegram Mini App ready:** Touch targets >= 44px, clean bottom safe-area spacing, zero horizontal overflow.

## 3. Motion Choreography (`motion/react`)
- Use `motion` with physically grounded springs (`stiffness: 280, damping: 28`) and crisp ease-out curves (`[0.22, 1, 0.36, 1]`).
- Respect `prefers-reduced-motion`.
- Animate layout transitions (`layoutId` for active category tabs, smooth drawer/panel springs for the bottom-right AI assistant).
- Avoid uniform staggered fade-up on every single element; use scroll-linked reveals selectively for section entrances.
