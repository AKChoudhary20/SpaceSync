# Development Guide

This guide explains how to extend and maintain the 3D Massing Editor codebase.

## Architecture Overview

### Dependency Flow

```
main.js (orchestrator)
├─> Core Systems
│   ├─> SceneManager (Three.js infrastructure)
│   ├─> CameraController (user navigation)
│   └─> LightManager (lighting setup)
├─> Data Managers
│   ├─> MassManager (mass CRUD)
│   ├─> SelectionManager (selection state)
│   └─> CommandManager (undo/redo)
├─> Utilities
│   ├─> RaycasterUtil (picking)
│   ├─> GridSnap (alignment)
│   └─> BoundingBoxUtil (collision)
└─> UI Components
    ├─> PropertiesPanel (edit dimensions)
    └─> StatusBar (FAR display)
```

**Key Principle:** Each module is **independent** and communicates via **callbacks** or **dependency injection**.

---

## Adding a New Feature

### Example: Rename Masses

#### Step 1: Extend MassManager

```javascript
// src/managers/MassManager.js
renameMass(massId, name) {
    const mass = this.getMassById(massId);
    if (mass) {
        mass.name = name;
        mass.mesh.userData.name = name;
    }
}
```

#### Step 2: Create Command

```javascript
// src/commands/RenameMassCommand.js
export class RenameMassCommand {
    constructor(massManager, massId, newName) {
        this.massManager = massManager;
        this.massId = massId;
        this.newName = newName;
        const mass = massManager.getMassById(massId);
        this.oldName = mass.name || '';
    }

    execute() {
        this.massManager.renameMass(this.massId, this.newName);
    }

    undo() {
        this.massManager.renameMass(this.massId, this.oldName);
    }
}
```

#### Step 3: Add UI Input

```javascript
// src/ui/PropertiesPanel.js
constructor(...) {
    // ... existing code
    this.nameInput = document.getElementById('prop-name');
    // Add event listener
}

onNameChange() {
    const newName = this.nameInput.value.trim();
    const command = new RenameMassCommand(
        this.massManager,
        this.currentMassId,
        newName
    );
    this.commandManager.execute(command);
}
```

#### Step 4: Update HTML

```html
<!-- index.html -->
<div class="property-group">
    <label for="prop-name">Name</label>
    <input type="text" id="prop-name">
</div>
```

---

## Common Extension Points

### 1. Add a New Command

**File:** `src/commands/YourCommand.js`

```javascript
export class YourCommand {
    constructor(dependencies, ...params) {
        this.dependencies = dependencies;
        this.params = params;
    }

    execute() {
        // Perform the action
    }

    undo() {
        // Revert the action
    }
}
```

**Usage in main.js:**
```javascript
import { YourCommand } from './commands/YourCommand.js';

// In event handler:
const command = new YourCommand(manager, param1, param2);
this.commandManager.execute(command);
```

### 2. Add UI Component

**File:** `src/ui/YourComponent.js`

```javascript
export class YourComponent {
    constructor(dependencies) {
        this.element = document.getElementById('your-element-id');
        this.setupListeners();
    }

    setupListeners() {
        this.element.addEventListener('...', () => {
            // Handle interaction
        });
    }
}
```

### 3. Add Utility Function

**File:** `src/utils/YourUtil.js`

```javascript
export class YourUtil {
    static doSomething(input) {
        // Pure function logic
        return result;
    }
}
```

---

## Testing Features Locally

### Debug Mode

Add to `main.js` for console access:

```javascript
window.DEBUG = {
    sceneManager: this.sceneManager,
    massManager: this.massManager,
    selectionManager: this.selectionManager,
    commandManager: this.commandManager
};
```

Then in browser console:
```javascript
DEBUG.massManager.getAllMasses()
DEBUG.selectionManager.getSelectedIds()
```

### Keyboard Shortcuts for Testing

Add temporary shortcuts to `onKeyDown()`:

```javascript
// Test: 'T' creates 5 random masses
if (e.key === 't') {
    for (let i = 0; i < 5; i++) {
        this.placeNewMass({
            x: Math.random() * 50,
            z: Math.random() * 40,
            y: 0
        });
    }
}
```

---

## Memory Management

### Disposing Resources

When removing objects:

```javascript
// ✅ CORRECT - dispose geometry & material
mesh.geometry.dispose();
mesh.material.dispose();
scene.remove(mesh);

// ❌ WRONG - memory leak
scene.remove(mesh);
```

### Event Listener Cleanup

```javascript
// ✅ Store reference to remove later
this.listener = () => { /* handler */ };
element.addEventListener('click', this.listener);

// Remove in dispose()
element.removeEventListener('click', this.listener);

// ❌ WRONG - can't remove anonymous function
element.addEventListener('click', () => { /* handler */ });
```

---

## Code Style Guide

### Naming Conventions

```javascript
// Classes: PascalCase
class MassManager {}
class AddMassCommand {}

// Functions/methods: camelCase
getAllMasses()
createMass()

// Constants: UPPER_SNAKE_CASE
const GRID_SIZE = 1;
const FAR_WARNING_THRESHOLD = 2.5;

// Private methods: prefix with underscore
_updateBoundingBox()
_validateDimensions()
```

### Comments

```javascript
// Use JSDoc for public methods
/**
 * Get mass by ID
 * @param {number} massId - The mass identifier
 * @returns {Object|null} The mass object or null
 */
getMassById(massId) { ... }

// Use inline comments for complex logic
// Keep bottom face fixed by adjusting center Y
mass.mesh.position.y += heightDelta / 2;
```

### File Organization

1. **Imports** — Top of file
2. **Class/Function definition** — Clear structure
3. **Constructor** — Always first method
4. **Public methods** — Before private methods
5. **Comments** — Above each section

```javascript
import { Module } from './path.js';

export class MyClass {
    constructor() { }

    // Public methods
    publicMethod() { }

    // Private methods (prefixed with _)
    _privateHelper() { }

    // Cleanup
    dispose() { }
}
```

---

## Performance Tips

### Raycasting Optimization

```javascript
// ✅ Only raycast relevant objects
const raycastObjects = [...allMasses, ground];
this.raycaster.raycastObjects(raycastObjects);

// ❌ Don't raycast against everything
this.raycaster.raycastObjects(this.sceneManager.scene.children);
```

### Shadow Map Size

```javascript
// Adjust based on quality needs
directionalLight.shadow.mapSize.width = 2048;  // Higher = better quality, slower
directionalLight.shadow.mapSize.width = 512;   // Lower = faster, lower quality
```

### History Size

```javascript
// Limit undo stack to prevent memory growth
this.commandManager = new CommandManager(20); // Max 20 commands
```

---

## Debugging Common Issues

### Issue: Masses not visible

**Check:**
```javascript
// 1. Is mass added to scene?
console.log(this.sceneManager.scene.children);

// 2. Is camera looking at it?
console.log(this.cameraController.camera.position);

// 3. Is it within shadow frustum?
console.log(this.lightManager.directionalLight.shadow.camera);
```

### Issue: Undo not working

**Check:**
```javascript
// 1. Is command executing?
console.log('Before:', this.commandManager.undoStack.length);
this.commandManager.execute(command);
console.log('After:', this.commandManager.undoStack.length);

// 2. Does command have execute() and undo()?
const cmd = new AddMassCommand(...);
console.log(typeof cmd.execute, typeof cmd.undo);
```

### Issue: Raycasting misses objects

**Check:**
```javascript
// 1. Is raycaster positioned correctly?
this.raycaster.setMousePosition(e.clientX, e.clientY);

// 2. Are objects in frustum?
const frustum = new THREE.Frustum();
frustum.setFromProjectionMatrix(camera.projectionMatrix);
console.log(frustum.containsPoint(mesh.position));
```

---

## Release Checklist

Before deploying:

- [ ] Test all keyboard shortcuts
- [ ] Test undo/redo with mixed commands
- [ ] Verify shadows display correctly
- [ ] Check FAR calculation accuracy
- [ ] Test multi-select on 10+ masses
- [ ] Verify memory cleanup (DevTools → Memory)
- [ ] Test on Chrome, Firefox, Safari
- [ ] Mobile responsiveness check
- [ ] No console errors or warnings

---

## Future Refactoring Ideas

1. **Separate Selection Visualization** — Create `SelectionVisualizer` class
2. **Event System** — Replace callbacks with EventEmitter pattern
3. **Undo/Redo Middleware** — Auto-command wrapping
4. **Mass Serialization** — Clean JSON export format
5. **Plugin Architecture** — Load custom tools/commands

---

## Questions?

Each module includes JSDoc comments explaining purpose and parameters. Feel free to extend as needed!
