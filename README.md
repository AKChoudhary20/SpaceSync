# 3D Massing Editor

A production-quality browser-based 3D building massing editor built with **Three.js**. Create, manipulate, and analyze architectural massing studies with real-time spatial calculations.

## Features

✅ **Place 3D Building Blocks** — Click to create 10×10×3m masses on a 50×40m site
✅ **Multi-Selection** — Shift+Click to select multiple masses simultaneously
✅ **Dynamic Resizing** — Adjust width, depth, height with bottom-face fixing
✅ **Stacking** — Automatically stack buildings on top of each other
✅ **Undo/Redo** — Full command history (20 steps) with Ctrl+Z / Ctrl+Y
✅ **Shadows & Lighting** — Real-time shadow casting from directional light
✅ **FAR Calculation** — Live Floor Area Ratio with site-boundary warnings
✅ **Grid Snapping** — 1m grid alignment for clean architecture
✅ **Responsive UI** — Properties panel and status bar integration

---

## Project Structure

```
space/
├── index.html                 # Entry point
├── style.css                  # Styling
├── src/
│   ├── main.js               # Application orchestrator
│   ├── core/
│   │   ├── SceneManager.js    # Three.js scene setup
│   │   ├── CameraController.js # Perspective camera + OrbitControls
│   │   └── LightManager.js    # Directional light + shadows
│   ├── managers/
│   │   ├── MassManager.js     # Create/update/delete masses
│   │   ├── SelectionManager.js # Selection + multi-select
│   │   └── CommandManager.js  # Undo/redo system
│   ├── commands/
│   │   ├── AddMassCommand.js      # Create mass command
│   │   ├── DeleteMassCommand.js   # Delete mass command
│   │   └── ResizeMassCommand.js   # Resize mass command
│   ├── utils/
│   │   ├── RaycasterUtil.js   # Mouse picking
│   │   ├── GridSnap.js        # Grid alignment
│   │   └── BoundingBoxUtil.js # Collision & dimensions
│   └── ui/
│       ├── PropertiesPanel.js # Dimension editor
│       └── StatusBar.js       # FAR display + status
```

### File Purpose Guide
<img width="1909" height="1019" alt="Screenshot 2026-03-22 011526" src="https://github.com/user-attachments/assets/d5bf3b9a-b672-4b20-8272-7f189e3c3408" />

DEMO EXPLANATION VIDEO- https://youtu.be/gsnsCl-g24U



| Module | Purpose |
|--------|---------|
| **SceneManager** | Manages Three.js scene, renderer, ground plane, grid |
| **CameraController** | Perspective camera with OrbitControls for navigation |
| **LightManager** | Directional light with shadow mapping enabled |
| **MassManager** | CRUD operations on building masses, dimensions tracking |
| **SelectionManager** | Selection state, highlighting, multi-select bounding box |
| **CommandManager** | Executes/undoes/redoes commands, maintains history stacks |
| **AddMassCommand** | Command to place new mass (supports undo) |
| **DeleteMassCommand** | Command to remove mass (saves state for undo) |
| **ResizeMassCommand** | Command to modify mass dimensions |
| **RaycasterUtil** | Ray-mouse intersection for picking objects |
| **GridSnap** | Snaps positions/dimensions to 1m grid |
| **BoundingBoxUtil** | AABB collision detection, footprint calculations |
| **PropertiesPanel** | UI inputs for editing selected mass dimensions |
| **StatusBar** | Displays FAR, status messages, warning indicators |

---

## Usage

### Running the Editor

1. **Start a local HTTP server:**
   ```bash
   # Using Python 3
   python -m http.server 8000

   # Or using Node.js
   npx http-server
   ```

2. **Open in browser:**
   ```
   http://localhost:8000
   ```

### Keyboard & Mouse Controls

| Action | Control |
|--------|---------|
| **Place Mass** | Click ground plane |
| **Select Single** | Click mass |
| **Multi-Select** | Shift + Click mass |
| **Deselect All** | Click empty ground |
| **Delete Selected** | Delete key or button |
| **Undo** | Ctrl + Z (Cmd + Z on Mac) |
| **Redo** | Ctrl + Y (Cmd + Shift + Z on Mac) |
| **Reset Camera** | R key |
| **Orbit Camera** | Click & drag with right mouse button |

### Properties Panel

When a mass is selected:
- **Width** — Adjust X-axis dimension (1m minimum)
- **Depth** — Adjust Z-axis dimension (1m minimum)
- **Height** — Adjust Y-axis dimension (1m minimum)
  - ⚠️ Bottom face stays fixed when resizing

### Status Bar

- **FAR Display** — Floor Area Ratio = Total Floor Area / 2000 m²
  - 🔴 **Red warning** when FAR > 2.5 (over-development)
- **Status Messages** — Temporary feedback on actions

---

## Architecture Highlights

### 1. **Command Pattern (Undo/Redo)**

```javascript
// Every action is a reversible command
class ResizeMassCommand {
    execute() { /* apply change */ }
    undo()    { /* revert change */ }
}

// CommandManager tracks stacks
commandManager.execute(command);
commandManager.undo();
commandManager.redo();
```

### 2. **Manager-Based Organization**

- **MassManager** — Owns all mass objects & their data
- **SelectionManager** — Handles selection state & visuals
- **CommandManager** — Executes/tracks commands
- Managers are **loosely coupled** via dependency injection

### 3. **Clean Separation of Concerns**

- **Core** — Three.js infrastructure (scene, camera, lights)
- **Managers** — Business logic (masses, selection, commands)
- **Utils** — Pure functions (raycasting, snapping, collision)
- **UI** — Input/output components (properties, status)

### 4. **Memory & Cleanup**

- Geometries/materials are **disposed** on deletion
- Event listeners can be removed via cleanup methods
- No global variables — everything is instantiated explicitly

---

## Technical Details

### Mass Structure

```javascript
{
    id: 0,
    mesh: THREE.Mesh,
    width: 10,    // X dimension
    depth: 10,    // Z dimension
    height: 3,    // Y dimension
    color: Color,
    createdAt: timestamp
}
```

### Height-Preserving Resize

When changing height while keeping the bottom face fixed:

```
Initial: Box at y=1.5, height=3, bottom at y=0
Change height to 5: Bottom stays at y=0, center moves to y=2.5
Formula: newY = oldY + (heightDelta / 2)
```

### FAR Calculation

```
Floors per mass = ceil(height / 3)
Floor Area per mass = width × depth × floors
Total Floor Area = sum of all floor areas
FAR = Total Floor Area / 2000 m²
```

### Grid Snapping

All positions snap to 1m grid:
```javascript
snappedX = round(x / 1) × 1
snappedZ = round(z / 1) × 1
```

---

## Code Quality Standards

✅ **ES6 Modules** — Clean imports/exports
✅ **No Global State** — Dependency injection everywhere
✅ **Meaningful Names** — Variables & functions self-document
✅ **Single Responsibility** — Each class does one thing
✅ **Memory-Safe** — Proper disposal of THREE.js resources
✅ **Error Resilience** — Null checks, default values
✅ **Readable Structure** — Consistent formatting & comments

---

## Performance Considerations

- **Shadow Mapping** — 2048×2048 texture, updated every frame
- **Raycasting** — Optimized against all masses + ground only
- **Memory** — Geometries disposed on deletion (no leaks)
- **Rendering** — Standard mesh rendering, no advanced techniques needed for typical site counts
- **History Limit** — 20 commands max prevents memory bloat

---

## Future Enhancement Ideas

While not implemented, the architecture supports:

- **Drag to Move** — Add mouse tracking for repositioning
- **Collision Warnings** — Check overlapping masses
- **Export/Import** — Save design as JSON, load later
- **Naming** — Label individual masses
- **Color Picker** — Choose custom colors
- **Measurements** — Display dimension labels in 3D
- **Photo Export** — Render current view as PNG
- **Statistics Panel** — Breakdown of footprints, floor counts

---

## Browser Compatibility

- **Chrome/Edge** — Full support
- **Firefox** — Full support
- **Safari** — Full support (WebGL required)

Requires ES6 module support and WebGL 2.0.

---

## License

MIT — Use freely in your projects.

---

## Questions?

Review the inline code comments for detailed explanations in each module. The codebase is designed to be both **production-ready** and **educational**.
