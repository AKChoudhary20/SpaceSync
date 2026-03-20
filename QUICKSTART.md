# Quick Start Guide

## Setup (30 seconds)

### Option 1: Python HTTP Server (Recommended)
```bash
cd space/
python -m http.server 8000
```

### Option 2: Node.js HTTP Server
```bash
cd space/
npx http-server
```

### Option 3: Visual Studio Code Live Server Extension
- Install "Live Server" extension in VS Code
- Right-click `index.html` → "Open with Live Server"

## Open in Browser

Navigate to:
```
http://localhost:8000
```

---

## First 2 Minutes

1. **See the Ground** — Green gridded plane (50m × 40m site)
2. **Place a Mass** — Click anywhere on the ground
3. **See the Box** — 10m × 10m × 3m building appears with shadow
4. **Select It** — Click the box (turns orange)
5. **Edit Properties** — Change width/depth/height in right panel
6. **Multi-Select** — Shift+Click another mass to select both
7. **Delete** — Press Delete or click Delete button
8. **Undo** — Press Ctrl+Z to bring it back
9. **Stack** — Click on top of a mass to stack a new one
10. **Check FAR** — Look at bottom-right corner (FAR: X.XX)

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Click | Place mass or select |
| Shift+Click | Add to selection |
| Delete | Remove selected masses |
| Ctrl+Z | Undo |
| Ctrl+Y | Redo |
| R | Reset camera view |
| Right-drag | Rotate camera |
| Scroll | Zoom in/out |

---

## Understanding the UI

### Left Panel: Instructions
Quick reference of controls.

### Right Panel: Properties
**Only appears when 1 mass is selected:**
- Width (m) — Horizontal size (X-axis)
- Depth (m) — Depth size (Z-axis)
- Height (m) — Vertical height (Y-axis)
- Delete Selected — Remove this mass

### Bottom Bar: Status
- **Left** — Status message (shows temporary feedback)
- **Right** — FAR display (Floor Area Ratio)
  - Green = Normal
  - Red = Over-developed (FAR > 2.5)

---

## Understanding the 3D View

- **Gray grid** — 1m spacing on ground
- **Colored boxes** — Your building masses
- **Shadows** — Cast from light above (NW direction)
- **Colored lines** — Multi-selection outline (when 2+ selected)
- **Orange highlight** — Selected masses

---

## Example Workflow

### Creating a Development Scheme

1. **Place Base Building**
   - Click center of site → mass appears
   - Change width to 20, depth to 15
   - Set height to 12 (4 floors at 3m each)

2. **Add Companion Building**
   - Click next to it → new mass
   - Keep at 10×10, height 6
   - Multi-select both (Shift+Click each)

3. **Check FAR**
   - Base: 20×15×4 floors = 1,200 m²
   - Companion: 10×10×2 floors = 200 m²
   - Total: 1,400 m² ÷ 2,000 = 0.70 FAR ✓ (under limit)

4. **Stack Additional Building**
   - Click on top of base building
   - Adjust to match design height
   - Watch FAR update in real-time

5. **Undo a Mistake**
   - Press Ctrl+Z to revert last action
   - Can undo up to 20 steps back

---

## Technical Requirements

- **Modern browser** (Chrome, Firefox, Safari, Edge)
- **WebGL 2.0 support** (required by Three.js)
- **JavaScript enabled**
- **ES6 modules** support

Check WebGL support: https://www.khronos.org/webgl/wiki/Getting_WebGL_Working

---

## File Structure Quick Reference

```
📦 space/
├── 📄 index.html          ← Open this in browser
├── 📄 style.css           ← Styling
├── 📄 README.md           ← Full documentation
├── 📄 DEVELOPMENT.md      ← Developer guide
├── 📄 package.json        ← Project metadata
└── 📁 src/
    ├── 📄 main.js         ← Application start
    ├── 📁 core/           ← Three.js setup
    ├── 📁 managers/       ← Business logic
    ├── 📁 commands/       ← Undo/redo commands
    ├── 📁 utils/          ← Helper functions
    └── 📁 ui/             ← User interface
```

---

## Troubleshooting

### Issue: Black screen
- ✓ Check browser console (F12) for errors
- ✓ Ensure HTTP server is running (not file:// protocol)
- ✓ Check WebGL support: https://webglreport.com/

### Issue: Can't click masses
- ✓ Make sure you're not dragging (right-click to orbit camera)
- ✓ Try clicking in the center of the mass
- ✓ Check if properties panel is in the way

### Issue: Undo doesn't work
- ✓ Use Ctrl+Z (not Cmd+Z unless on Mac)
- ✓ Check that you've performed an action to undo
- ✓ History limit is 20 commands

### Issue: Shadows look wrong
- ✓ This is normal on very tall buildings
- ✓ Try moving building closer to center of site
- ✓ Shadows update in real-time as you move camera

---

## Next Steps

1. **Read the README** — Full feature documentation
2. **Review DEVELOPMENT.md** — For extending the code
3. **Check the code** — Well-commented and modular
4. **Build your design** — Start creating!

---

## Tips & Tricks

💡 **Stacking Smart**
- Place base building first
- Click directly on top edge to stack perfectly aligned
- Stack creates at the exact top surface height

💡 **Multi-Editing**
- Select multiple masses (Shift+Click)
- Properties panel disables (can't edit multiple at once)
- But they all delete together

💡 **FAR Breakdown**
- FAR = Total Floor Area ÷ 2000
- Height 3m = 1 floor, 6m = 2 floors, 9m = 3 floors
- Use FAR to target density goals

💡 **Precision Alignment**
- All positions snap to 1m grid automatically
- Dimensions also snap to 0.5m increments
- No manual alignment needed

💡 **Camera Control**
- Right-drag to rotate view
- Scroll to zoom
- Press R to reset to top-down view

---

## Keyboard Shortcuts (Complete List)

```
PLACEMENT & SELECTION
  Click               Place new mass or select
  Shift+Click         Add/remove from selection
  Click empty space   Deselect all

EDITING
  Delete              Remove selected masses
  Properties panel    Adjust width/depth/height

HISTORY
  Ctrl+Z              Undo last action
  Ctrl+Y              Redo (undo the undo)

CAMERA
  R                   Reset camera to top-down
  Right-drag          Rotate view
  Scroll              Zoom in/out

macOS Equivalents:
  Cmd+Z               Undo (instead of Ctrl+Z)
  Cmd+Shift+Z         Redo (instead of Ctrl+Y)
```

---

## How FAR is Calculated

**The Math:**
```
For each building:
  Floors = ceiling(Height ÷ 3)
  FloorArea = Width × Depth × Floors

Total FAR = (Sum of all FloorAreas) ÷ 2000 m²

Example:
  Building A: 10×10×6m = 10×10×2 floors = 200 m²
  Building B: 20×20×9m = 20×20×3 floors = 1,200 m²
  Total: 1,400 m²
  FAR: 1,400 ÷ 2,000 = 0.70
```

**Zoning Context:**
- 0.0–1.0 FAR = Low density (residential)
- 1.0–2.5 FAR = Medium density (mixed-use)
- 2.5+ FAR = High density (shown in red warning)

---

Ready to design? Click on the ground and start building! 🏗️
