---
name: Saad Ali
description: A monochrome portfolio of interactive graphics and software projects.
colors:
  paper: "#0d0d0e"
  ink: "#f3f3f1"
  muted: "#bcbcbc"
  edge: "#ffffff30"
  light-paper: "#f7f7f5"
  light-ink: "#202020"
  light-muted: "#525250"
  light-edge: "#17171738"
  cursor: "#416fff"
  cursor-label: "#2755db"
typography:
  brand:
    fontFamily: "Outfit"
    fontSize: "clamp(20px,1.45vw,23px)"
    fontWeight: 280
    lineHeight: 1.32
  display:
    fontFamily: "Outfit"
    fontSize: "clamp(42px,5vw,76px)"
    fontWeight: 260
    lineHeight: 1.12
    letterSpacing: "-.03em"
  title:
    fontFamily: "Outfit"
    fontSize: "clamp(22px,1.73vw,30px)"
    fontWeight: 280
    lineHeight: 1.25
  body:
    fontFamily: "Outfit"
    fontSize: "clamp(18px,1.32vw,21px)"
    fontWeight: 280
    lineHeight: 1.58
  counter:
    fontFamily: "ui-monospace, monospace"
    fontSize: "14px"
    letterSpacing: ".05em"
rounded:
  capsule: "100px"
  media: "10px"
  focus: "4px"
spacing:
  gutter: "max(3.55vw,20px,env(safe-area-inset-left))"
  cap: "max(3.5svh,20px,env(safe-area-inset-top))"
  foot: "max(2.8svh,14px,env(safe-area-inset-bottom))"
components:
  navigation:
    textColor: "{colors.muted}"
    rounded: "{rounded.capsule}"
    padding: "0 2px 0 4px"
  navigation-current:
    textColor: "{colors.ink}"
  counter:
    textColor: "{colors.muted}"
    typography: "{typography.counter}"
  project-link:
    textColor: "{colors.ink}"
  gallery-arrow:
    size: "46px"
  manual-copy:
    backgroundColor: "{colors.paper}"
    width: "min(270px,70vw)"
    padding: "8px"
---

# Design System: Saad Ali

## Overview

**Silver & Ember**

Silver grains trace a single broad wave across charcoal. Copper filaments follow its folds and catch light near the pointer. A tap turns the wave clockwise into a tilted accretion disk with a dark center and a luminous rim. A second tap turns it back. Grains part along the pointer path and settle in its wake. Scale the folds to the screen width on phones and keep the upper arc clear of navigation in landscape.

Project screenshots take the same central space as the wave. Thin outlines and light lettering carry through to the quieter reading pages.

**Key Characteristics**

- A single navigation capsule
- Copper highlights woven through silver grains or translucent graphite
- Project images with captions outside the frame

## Colors

Dark is the default. In light mode, translucent graphite surfaces replace the individual grains on Home. Keep the copper highlights and switch the palette without restarting the animation.

- **Ivory Pocket** uses a finely textured yellow plastic shell (#ffe471 to #f9ca2d), pink A and B buttons, a charcoal D-pad and a black bezel in both themes. Keep the 19px corners and 56px lower-right sweep scoped to the device.
- **Paper** sets a charcoal or porcelain background.
- **Ink** draws primary text, the current route marker and keyboard focus.
- **Muted** carries descriptions, inactive links and the project count.
- **Edge** draws translucent rules and borders. Keep the original colors in project screenshots.

## Typography

Local variable Outfit spans weights 100–900. Body text inherits 280. About pairs serif headings and lead copy with Outfit body text. Case study headings use light Outfit. Case study subheadings step up to 400. Balance headings and limit the lead paragraph to 42ch.

Use tabular monospace numerals for the gallery counter. At heights of 750px or less, gallery titles and descriptions shrink to 21px and 14px.

## Layout

The hero and sticky gallery each fill 100svh. Align the fixed header and three-column footer to the safe-area gutters. At 540px and narrower the header stacks and the footer gives its center action priority. Short landscape screens use tighter vertical margins.

Center case studies at 88% width up to 1140px. At 800px and below, move the sidebar below the text and keep the last return link below it. Both return links pair an accent-colored arrow with a plain text label. Stack Ivory Pocket above the biography through 740px. Use a horizontal Playground gallery through 1024px. Wider screens retain three landscape previews and direct contact links.

## Elevation & Depth

The navigation uses an 88% opaque surface over a 12px blur with a fine highlight and layered shadows. A small paper-colored text shadow protects the name. Keep the reading surfaces flat.

## Shapes

Use a 1px outline around the navigation capsule. Give each Playground preview a 13px radius and inset it in a softly shadowed frame.

## Components

- **Mouse cursor** uses a small solid blue hexagon. On links and buttons it expands into a thin outline. Over a project name it stretches into a darker blue label with the project's note in white. Keep the pointer aligned with the label's upper-left vertex. Leave the Ivory Pocket console, study canvases and text fields to their native cursors. Keyboard, touch, forced colors and reduced motion retain the original controls and static notes.
- **Navigation** pairs a theme toggle with three links. The active pill tracks the current section. Hovering or focusing another link leaves it in place until activation. A separate highlight fades in place inside the theme toggle on hover, keyboard focus or tap. Keep circular ends during travel with a 2px gap inside the outer border. Keep the skip link and the 2px ink focus outline with a 4px offset.
- **Wave** toggles through a button with `aria-pressed`. Allow vertical scrolling and pinch zoom. Keep both images available through the 2D canvas fallback when WebGL is unavailable.
- **Gallery** uses the wheel for multiple projects from 1025px wide and 630px tall with motion enabled. Each additional project adds 80svh of scroll. Up and Down keys and chevrons change projects. Disable the end controls at 32% opacity. Announce the caption politely and keep a focusable project link.
- **Gallery alternatives** use horizontal scroll snapping with adjacent covers on smaller screens. Center the slide numbers and a 112–138px progress line together. Each segment selects its slide with a touch target of at least 44px square. Reduced motion uses a static vertical list. Index offers compact text rows. Restore the selected project and keyboard focus on return.
- **Playground** previews use sky, lime and lilac from Projects, each with an interaction cue and matching line drawing. Trigger a short preview on hover or focus on desktop. On phones and tablets, animate only the centered, visible preview. With reduced motion, keep previews still and navigation instant. Each interactive study shares its preview’s palette and background in both themes. Keep the instructions, pause and reset controls and omit the footer throughout Playground.
- **About** opens with a serif introduction. Place the yellow console alongside the full biography, followed by numbered focus areas, university roles, education and contact. The device rests at a slight angle and straightens on hover or keyboard focus. The rim, bezel and button highlights shift with the angle under a fixed upper-left light. Only left and right change photos. The D-pad ticks on each press. A selects the default animated pixelated halftone. B selects larger color pixels. Press the active button again for the original photo. Both effects use the same shutter sound. Keep only SA / MEMORY on the bezel. With reduced motion, keep the case upright and the pixel grid still. Fade scrolling text beneath the full width of the navigation.
- **About links** show a selectable email address above the mail action, GitHub, LinkedIn and résumé. Let the links wrap below the action on smaller screens.
- **Compact navigation** keeps the full name above the pill at the top of Home through 540px. After scrolling 24px and on other pages, use an accessible Home icon beside the raised pill. Tablets keep the name and pill side by side. Allow for the browser controls and safe area.
- **Home footers** show Pakistan · GMT+5 through 1024px. Above 1024px, show “My local time” with a 12-hour Pakistan clock, seconds and GMT+5. Keep the copyright on the right. At every width, fade the labels over 72px of scrolling, finishing 16px before they reach the navigation. Hide them immediately at the clearance threshold with reduced motion. Show the Projects and case study footers only above 1024px.
- **Copy link** on case studies confirms success with a toast. On failure, focus and select the value in a read-only field.

## Do's and Don'ts

### Do:

- **Do** respect reduced motion for the wave, Ivory Pocket and navigation pill.
- **Do** keep the 240ms caption entrance subtle with just 5px of vertical travel.

### Don't:

- **Don't** autoplay studies or animate the gallery under reduced motion.
- **Don't** place project titles or actions over screenshot details.
