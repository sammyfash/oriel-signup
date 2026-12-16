---
name: Oriel sign-up
description: Warm paper member-card sign-up for an invented creators' community
colors:
  paper: "#F6F1E9"
  surface: "#FFFCF7"
  subtle: "#EFE7DB"
  border: "#E1D6C6"
  ink: "#231A14"
  muted: "#6E6259"
  accent: "#C8441F"
  on-accent: "#FFFFFF"
  stage-light: "#FBC79E"
  stage-deep: "#EC7345"
  glow-cream: "#FFE3B8"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "44px"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  card-name:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  input:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4
  small:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
  button:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1
rounded:
  input: "12px"
  button: "14px"
  chip: "16px"
  card: "28px"
  stage: "28px"
  pill: "999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  8: "32px"
  12: "48px"
  16: "64px"
  20: "80px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    height: "56px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.input}"
    rounded: "{rounded.input}"
    padding: "0 16px"
    height: "52px"
  member-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "36px"
    width: "400px"
  status-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.chip}"
    padding: "12px 16px"
  toggle:
    backgroundColor: "{colors.subtle}"
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    padding: "4px"
---

# Oriel sign-up design system

Approved through the web design workflow on 15 Dec 2026: wireframe A (split stage) in stage 2, Warm paper colour in stage 3. Figma: https://www.figma.com/design/gsC1wrNRdTOoLPsfMJM6o7

## Overview

A warm, paper-like sign-up page where a member card builds itself as the person types. The form sits in a 40% column on the left. The right 60% is a stage with a sunset gradient, where the card is the hero and status chips pop in beside it as each step is done.

## Colors

- **Paper** `#F6F1E9` is the page. **Surface** `#FFFCF7` is for the card, inputs, chips and the toggle's selected pill.
- **Subtle** `#EFE7DB` fills the toggle track, the photo slot and the craft tag. **Border** `#E1D6C6` outlines inputs and chips.
- **Ink** `#231A14` is for all main text. **Muted** `#6E6259` is for helper text, labels on the card and inactive steps (5.3:1 on paper, 4.8:1 on subtle).
- **Accent** `#C8441F` (burnt orange) is for actions only: the primary button, the focused input's border, the active step, the logo mark and the ticks in status chips. White on accent is 4.9:1.
- **Stage:** a linear gradient from `#FBC79E` (top left) to `#EC7345` (bottom right), with two blurred glows: cream `#FFE3B8` at 90% top left and accent at 45% bottom right, blur 140px.

## Typography

- **Bricolage Grotesque SemiBold** for the page heading and the name on the card.
- **Geist** for everything in the interface: body, labels, inputs, buttons.
- No monospace and no small all-caps labels anywhere. Numbers that need to line up (the code boxes, the percentage) use Geist with tabular figures.
- Scale: 44 heading, 30 card name, 16 body and button, 15 inputs, 14 labels, 13 small print, 12 work-card captions.

## Layout

- Desktop only, designed at 1440 × 900.
- Form column: 576px wide, padding 48px top and bottom, 80px left, 64px right. Form content is 432px wide and spaced at 20px.
- Stage: 840 × 868, inset 16px from the top, right and bottom edges, corners 28px.
- The right-hand panel has two sides and flips between them. The front is a full-bleed collage image, shown on log in and on sign up until the person types the first letter of their name. Then the panel flips to a second collage (same wall, centre left bare) and the 380px profile card pops in, with the step rail 22px directly below it.
- Spacing steps: 4, 8, 12, 16, 20, 24, 32, 48, 64, 80.

## Elevation & Depth

- Member card: shadow in ink at 16%, y 30px, blur 70px.
- Status chips and the step rail sit flat on a surface at 92% opacity, so they stay readable on the gradient.

## Shapes

Corners: inputs 12, button 14, chips 16, card and stage 28, toggle and step rail fully round.

## Components

- **Finish screen:** when sign-up is done, the right panel opens out over the whole page (clip from the panel's edge to full width). The background is the second collage, blurred and warmed so it sits back. The heading "Welcome to Oriel, {first name}" and the live profile link sit above the centred profile card, which gains "View your profile" and "Edit profile" buttons. Four tilted photo cards of other members' work (ceramics, photography, paper-cut illustration, music) float in the corners, and confetti plays once. It is a display moment, so nothing else on the page can be reached while it shows.

- **Input:** 50px tall, with a faint `border` edge at rest (the field is identified by its label, icon and placeholder, so the faint edge is decoration), icon on the left (18px, muted), value in ink, a tick on the right once it's valid. On focus the border turns accent at 1.5px.
- **Primary button:** 56px, accent fill, white text, arrow icon on the right.
- **Log in / Sign up toggle:** subtle track with a surface pill marking the active side.
- **Profile card:** shows what the member's profile will look like once they finish signing up, with no "preview" label. It pops in when the first letter of the name is typed, then fills in as they type: a cover whose gradient changes with their craft, an avatar that shows initials and then their photo, name and @username (letters spring in), email with a verified mark, craft and city tags, stats at zero, and a profile-strength bar. A soft accent outline glides to whichever part of the card the focused field controls.
- **Collage images:** two variations, one per side of the panel. A mixed-media collage of torn photos, graffiti strokes and tape in the brand's orange, peach and brown. It shifts slightly with the mouse.
- **Email toast:** appears at the top of the stage on the verify step with the code.
- **Step rail:** Details, Verify email, Add photo, directly under the preview card. The current step is an accent circle with a short progress bar; finished steps get a tick.
- **Icons:** Lucide line icons, 2px stroke, round caps, at 14, 16, 18 and 28px. One style everywhere.

## Do's and Don'ts

- Do keep accent for actions and completed states only, so it always means "this is done" or "do this".
- Do give any text on the gradient its own surface backing.
- Don't add a second accent colour or a second icon style.
- Don't put helper text in muted on the gradient directly; it fails contrast.

## Motion (direction for stage 5)

Proposed feel, to confirm at stage 5: warm and tactile. Soft springs, with the card settling into place like paper landing on a desk. Nothing snappy or glitchy. Every motion respects reduced-motion settings.
