SWARM CHOREOGRAPHY BUILDER — Functioning UI Prototype
========================================================

HOW TO RUN
-----------
Because this prototype uses localStorage to pass your shape selections from
page to page, it works best served over a local web server rather than
opened directly as a file:// path (some browsers block localStorage on
file:// pages).

Easiest way (Python, already on most machines):
  1. Open a terminal in this folder
  2. Run:  python3 -m http.server 8080
  3. Open in your browser:  http://localhost:8080/en/index.html
     (or http://localhost:8080/bn/index.html for the Bangla version)

Alternatively, use the VS Code "Live Server" extension and open en/index.html.

FOLDER STRUCTURE
-----------------
en/        6 English screens (index, tutorial, shapes, timeline, playback, result)
bn/        6 Bangla screens (same structure, translated)
css/       shared stylesheet (style.css)
js/        shared interaction logic (app.js)
img/       your exported Figma pattern/icon assets

WHAT'S INTERACTIVE
--------------------
- Home screen: language toggle links between /en and /bn versions
- Choose Your Shapes: click up to 5 patterns to select them (visual highlight),
  Next enables once at least 1 is chosen
- Timeline: click a pattern in the side palette to "arm" it, then click an
  empty timestamp slot to place it — placed shapes disappear from the
  palette and the preview box updates live. Clicking a filled slot clears it
  back to the palette.
- Play button enables once at least one shape is placed
- Playback: shows the arranged sequence with an animated progress bar
- Result: Return to Home resets the saved selection for a fresh session

NOTES FOR YOUR REPORT / VIDEO
-------------------------------
- All 8 patterns (Rocket, Heart, Star, Flag, Water Lily, Infinity, Tiger,
  Butterfly) are wired in — selection logic is dynamic, not hardcoded.
- The "transition.jpg" image is used as the live preview whenever 2+ shapes
  are placed, representing the drone formation morph between patterns.
- This is a front-end UI/UX prototype only — no real drone/physics
  simulation runs behind it, matching the scope of a UI/UX design deliverable.
