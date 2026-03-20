import * as THREE from 'three';
import { SceneManager } from './core/SceneManager.js';
import { CameraController } from './core/CameraController.js';
import { LightManager } from './core/LightManager.js';
import { MassManager } from './managers/MassManager.js';
import { SelectionManager } from './managers/SelectionManager.js';
import { CommandManager } from './managers/CommandManager.js';
import { RaycasterUtil } from './utils/RaycasterUtil.js';
import { AddMassCommand } from './commands/AddMassCommand.js';
import { DeleteMassCommand } from './commands/DeleteMassCommand.js';
import { PropertiesPanel } from './ui/PropertiesPanel.js';
import { StatusBar } from './ui/StatusBar.js';
import { SectionCutView } from './ui/SectionCutView.js';

/**
 * 3D Massing Editor
 *
 * Main application class that orchestrates all components
 */
class MassingEditor {
    constructor() {
        console.log('📦 Initializing MassingEditor components...');

        // Initialize core systems
        const container = document.getElementById('canvas-container');
        console.log('Container element:', container);

        this.sceneManager = new SceneManager(container);
        console.log('✓ SceneManager initialized');

        this.cameraController = new CameraController(this.sceneManager);
        console.log('✓ CameraController initialized');

        this.lightManager = new LightManager(this.sceneManager);
        console.log('✓ LightManager initialized');

        // Initialize managers
        this.massManager = new MassManager(this.sceneManager);
        console.log('✓ MassManager initialized');

        this.selectionManager = new SelectionManager(this.massManager);
        console.log('✓ SelectionManager initialized');

        this.commandManager = new CommandManager(20);
        console.log('✓ CommandManager initialized');

        // Initialize utilities
        this.raycaster = new RaycasterUtil(
            this.cameraController.camera,
            this.sceneManager.scene,
            this.sceneManager.renderer
        );
        console.log('✓ RaycasterUtil initialized');

        // Initialize UI
        this.propertiesPanel = new PropertiesPanel(
            this.selectionManager,
            this.massManager,
            this.commandManager
        );
        console.log('✓ PropertiesPanel initialized');

        this.statusBar = new StatusBar(this.massManager, this.sceneManager);
        console.log('✓ StatusBar initialized');

        // Initialize Section Cut View
        this.sectionCutView = new SectionCutView(this.massManager, this.selectionManager);
        console.log('✓ SectionCutView initialized');

        // Sun shadow simulation state
        this.sunTime = 12; // 12:00 (noon) = hour of day
        this.sunEnabled = true;
        this.isMouseDown = false;
        this.mouseDownPos = { x: 0, y: 0 };
        this.mouseMoveThreshold = 5; // pixels
        this.isDragging = false;
        this.isShiftKeyDown = false; // Track Shift key state
        this.draggedMassId = null; // Track which mass is being dragged
        this.wasDraggingMass = false; // Track if we just finished dragging (blocks onClick)

        // Setup event listeners
        this.setupEventListeners();
        console.log('✓ Event listeners attached');

        // Start animation loop
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
        console.log('✅ MassingEditor fully initialized and rendering');
    }

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Mouse events
        window.addEventListener('mousedown', (e) => this.onMouseDown(e));
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('mouseup', (e) => this.onMouseUp(e));
        window.addEventListener('click', (e) => this.onClick(e));

        // Keyboard events
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));

        // Selection tracking for UI updates
        this.selectionManager.onSelectionChange(() => {
            this.statusBar.updateDisplay();
        });

        // Section Cut View toggle
        const sectionCutBtn = document.getElementById('section-cut-btn');
        sectionCutBtn.addEventListener('click', () => {
            this.sectionCutView.toggle();
            sectionCutBtn.classList.toggle('active');
        });

        // Sun Shadow time slider
        const sunTimeSlider = document.getElementById('sun-time-slider');
        sunTimeSlider.addEventListener('input', (e) => {
            this.sunTime = parseFloat(e.target.value);
            this.updateSunShadow();
            this.updateSunTimeDisplay();
        });

        // Initial sun setup
        this.updateSunShadow();
        this.updateSunTimeDisplay();
    }

    /**
     * Handle mouse down
     */
    onMouseDown(e) {
        this.isMouseDown = true;
        this.mouseDownPos = { x: e.clientX, y: e.clientY };
        this.isDragging = false;

        // If Shift is held down, check if clicking on a selected mass
        if (e.shiftKey) {
            this.raycaster.setMousePosition(e.clientX, e.clientY);
            const allMasses = this.massManager.getAllMashesMeshes();
            const intersection = this.raycaster.getFirstIntersection(allMasses);

            if (intersection) {
                const clickedMesh = intersection.object;
                if (!clickedMesh.userData.isGround) {
                    const mass = this.massManager.getMassByMesh(clickedMesh);
                    if (mass && this.selectionManager.isSelected(mass.id)) {
                        this.draggedMassId = mass.id;
                        console.log('🖱️ Starting drag of mass:', mass.name);
                    }
                }
            }
        }
    }

    /**
     * Handle mouse move
     */
    onMouseMove(e) {
        // Handle Shift+Drag to move selected mass
        if (this.isMouseDown && this.draggedMassId !== null) {
            const selectedIds = this.selectionManager.getSelectedIds();
            if (selectedIds.includes(this.draggedMassId)) {
                this.handleMassDrag(e);
                return;
            }
        }

        if (this.isMouseDown && !this.isDragging) {
            const dx = e.clientX - this.mouseDownPos.x;
            const dy = e.clientY - this.mouseDownPos.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > this.mouseMoveThreshold) {
                this.isDragging = true;
            }
        }
    }

    /**
     * Handle mass dragging with grid snapping
     */
    handleMassDrag(e) {
        const mass = this.massManager.getMassById(this.draggedMassId);
        if (!mass) return;

        const ground = this.sceneManager.getGround();
        if (!ground) return;

        // Set mouse position and raycast against ground
        this.raycaster.setMousePosition(e.clientX, e.clientY);
        const intersection = this.raycaster.getGroundIntersection(ground);

        if (!intersection) return;

        // Get the new position and snap to grid
        const newX = Math.round(intersection.x);
        const newZ = Math.round(intersection.z);

        // Move mass to new position (keep Y unchanged)
        mass.mesh.position.x = newX;
        mass.mesh.position.z = newZ;

        this.statusBar.showTemporaryStatus(`Moving ${mass.name}...`, 500);
        this.updateSectionView(); // Update section cut view as we drag
    }

    /**
     * Handle mouse up
     */
    onMouseUp(e) {
        this.isMouseDown = false;
        this.isDragging = false;

        // Track if we just finished dragging a mass (blocks onClick from toggling selection)
        this.wasDraggingMass = this.draggedMassId !== null;
        this.draggedMassId = null; // Stop dragging
    }

    /**
     * Handle click
     */
    onClick(e) {
        // Prevent interaction if user was dragging camera
        if (this.isDragging) {
            console.log('Dragging - ignoring click');
            return;
        }

        // Prevent interaction if user just finished dragging a mass
        if (this.wasDraggingMass) {
            console.log('Just finished mass drag - ignoring click');
            this.wasDraggingMass = false;
            return;
        }

        console.log('📍 Click detected at', e.clientX, e.clientY);

        this.raycaster.setMousePosition(e.clientX, e.clientY);

        // Check if clicking on UI elements
        if (this.isClickOnUI(e)) {
            console.log('Clicked on UI element - ignoring');
            return;
        }

        // Raycast against ground and masses
        const ground = this.sceneManager.getGround();
        console.log('Ground mesh:', ground);

        const allMasses = this.massManager.getAllMashesMeshes();
        console.log('Total masses:', allMasses.length);

        const raycastObjects = [...allMasses, ground];

        const intersection = this.raycaster.getFirstIntersection(raycastObjects);
        console.log('Intersection found:', intersection);

        if (!intersection) {
            console.log('No intersection - clearing selection');
            this.selectionManager.clearSelection();
            return;
        }

        const clickedMesh = intersection.object;
        console.log('Clicked mesh:', clickedMesh.name, clickedMesh.userData);

        // Check if ground was clicked
        if (clickedMesh.userData.isGround) {
            console.log('✅ Ground clicked at', intersection.point);
            this.placeNewMass(intersection.point);

            // Clear selection
            this.selectionManager.clearSelection();
            return;
        }

        // A mass was clicked
        const mass = this.massManager.getMassByMesh(clickedMesh);
        console.log('Mass clicked:', mass?.id);

        if (!mass) return;

        // Handle Ctrl+Click for stacking on top of mass
        if (e.ctrlKey || e.metaKey) {
            console.log('🏗️ Ctrl+Click - stacking on mass', mass.id);
            // Get the top surface Y position of the clicked mass
            const existingMass = this.massManager.getMassById(mass.id);
            const topY = existingMass.mesh.position.y + (existingMass.height / 2);

            // New box center should be at topY + (newHeight / 2)
            const newHeight = 3; // Default height
            const newBoxCenterY = topY + (newHeight / 2);

            const stackPosition = {
                x: existingMass.mesh.position.x,  // Use mass CENTER, not click point!
                z: existingMass.mesh.position.z,  // Use mass CENTER, not click point!
                y: newBoxCenterY
            };
            console.log(`Stack calc: existingTop=${topY}, newCenter=${newBoxCenterY}, stackPos=(${stackPosition.x}, ${stackPosition.z})`);
            this.placeNewMass(stackPosition);
            return;
        }

        // Handle multi-select with Shift
        if (e.shiftKey) {
            console.log('Shift+click - toggling selection');
            this.selectionManager.toggleSelection(mass.id);
        } else {
            console.log('Single click - selecting mass');
            this.selectionManager.selectMass(mass.id);
        }
    }

    /**
     * Check if click was on UI element (avoid mass interactions)
     */
    isClickOnUI(e) {
        const propertiesPanel = document.getElementById('properties-panel');
        const instructions = document.getElementById('instructions');
        const sunControl = document.getElementById('sun-control');
        const sectionCutControl = document.getElementById('section-cut-control');
        const statusBar = document.getElementById('status-bar');

        if (propertiesPanel && propertiesPanel.contains(e.target)) {
            return true;
        }
        if (instructions && instructions.contains(e.target)) {
            return true;
        }
        if (sunControl && sunControl.contains(e.target)) {
            return true;
        }
        if (sectionCutControl && sectionCutControl.contains(e.target)) {
            return true;
        }
        if (statusBar && statusBar.contains(e.target)) {
            return true;
        }

        return false;
    }

    /**
     * Place new mass at clicked position
     */
    placeNewMass(position) {
        console.log('🏗️ placeNewMass called with position:', position);

        const dimensions = {
            width: 10,
            depth: 10,
            height: 3
        };

        // If Y position is already set (> 0.5), it's a stack placement - don't override
        const isStackPlacement = position.y > 0.5;

        if (!isStackPlacement) {
            // Ground placement - start at Y=0 and check for nearby masses to stack on
            position.y = 0;

            // Check if clicking on top of another mass
            const nearbyMasses = this.findMassesAtPosition(
                { x: position.x, z: position.z },
                15 // Search radius
            );

            console.log('Nearby masses found:', nearbyMasses.length);

            if (nearbyMasses.length > 0) {
                // Stack on top of the highest mass
                const topY = Math.max(...nearbyMasses.map(m => {
                    const box = m.mesh.geometry.boundingBox;
                    if (box) {
                        box.applyMatrix4(m.mesh.matrixWorld);
                        return box.max.y;
                    }
                    return 0;
                }));
                // Position is center, so add half the height to topY
                position.y = topY + (dimensions.height / 2);
                console.log('Stacking - topY:', topY, 'new center Y:', position.y);
            }
        } else {
            console.log('🏗️ Forced stack placement at Y:', position.y);
        }

        const command = new AddMassCommand(
            this.massManager,
            position,
            dimensions,
            null // Random color
        );

        console.log('Executing AddMassCommand');
        this.commandManager.execute(command);
        this.statusBar.showTemporaryStatus('Mass created', 1000);
        this.updateSectionView(); // Update section cut view
        console.log('✅ Mass created successfully');
    }

    /**
     * Find masses near a position in XZ plane
     */
    findMassesAtPosition(position, searchRadius) {
        return this.massManager.getAllMasses().filter(mass => {
            const dx = mass.mesh.position.x - position.x;
            const dz = mass.mesh.position.z - position.z;
            const distance = Math.sqrt(dx * dx + dz * dz);
            return distance <= searchRadius;
        });
    }

    /**
     * Handle keyboard input
     */
    onKeyDown(e) {
        // Track Shift key for drag-to-move
        if (e.key === 'Shift') {
            this.isShiftKeyDown = true;
        }

        // Ctrl+Z or Cmd+Z: Undo
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            if (this.commandManager.undo()) {
                this.statusBar.showTemporaryStatus('Undo', 800);
            }
            return;
        }

        // Ctrl+Y or Cmd+Shift+Z: Redo
        if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
            e.preventDefault();
            if (this.commandManager.redo()) {
                this.statusBar.showTemporaryStatus('Redo', 800);
            }
            return;
        }

        // Delete key: Delete selected masses
        if (e.key === 'Delete') {
            e.preventDefault();
            const selectedIds = this.selectionManager.getSelectedIds();
            if (selectedIds.length > 0) {
                const command = new DeleteMassCommand(this.massManager, selectedIds);
                this.commandManager.execute(command);
                this.selectionManager.clearSelection();
                this.statusBar.showTemporaryStatus(
                    `Deleted ${selectedIds.length} mass(es)`,
                    1000
                );
                this.updateSectionView(); // Update section cut view
            }
            return;
        }

        // 'R': Reset camera
        if (e.key === 'r' || e.key === 'R') {
            this.cameraController.reset();
            return;
        }
    }

    /**
     * Handle keyboard key release
     */
    onKeyUp(e) {
        // Track Shift key release
        if (e.key === 'Shift') {
            this.isShiftKeyDown = false;
        }
    }

    /**
     * Animation loop
     */
    animate() {
        requestAnimationFrame(this.animate);

        // Update controls (but not while dragging a mass)
        if (this.draggedMassId === null) {
            this.cameraController.update();
        }

        // Check and highlight overlaps
        this.updateOverlapHighlighting();

        // Render scene
        this.sceneManager.render();
    }

    /**
     * Update overlap detection and highlighting
     */
    updateOverlapHighlighting() {
        const overlaps = this.massManager.getOverlapStatus();
        const overlappingIds = new Set();

        // Build set of overlapping mass IDs
        overlaps.forEach(pair => {
            overlappingIds.add(pair[0]);
            overlappingIds.add(pair[1]);
        });

        // Update materials for all masses
        this.massManager.getAllMasses().forEach(mass => {
            const isOverlapping = overlappingIds.has(mass.id);

            if (isOverlapping) {
                // Set to red
                if (!mass.overlapMaterial) {
                    mass.overlapMaterial = new THREE.MeshStandardMaterial({
                        color: 0xff0000, // Red
                        roughness: 0.7,
                        metalness: 0.1,
                        wireframe: false
                    });
                }
                mass.mesh.material = mass.overlapMaterial;
            } else {
                // Restore original color
                if (mass.originalMaterial && !mass.isSelected) {
                    mass.mesh.material = mass.originalMaterial;
                }
            }
        });
    }

    /**
     * Update sun shadow simulation based on time of day
     * Time: 6am to 6pm (6.0 to 18.0 in 24-hour format)
     */
    updateSunShadow() {
        // Convert time to angle (6am = 0°, 12pm = 90°, 6pm = 180°)
        const hoursSinceSix = this.sunTime - 6;
        const angleInDegrees = hoursSinceSix * 15; // 15° per hour
        const angleInRadians = angleInDegrees * Math.PI / 180;

        // Sun position in a circular arc
        const radius = 50; // Distance from center
        const height = 40; // Always high in the sky
        const sunX = Math.cos(angleInRadians) * radius;
        const sunZ = Math.sin(angleInRadians) * radius;

        // Update light position
        this.lightManager.setLightDirection(sunX, height, sunZ);
    }

    /**
     * Update the sun time display in the UI
     */
    updateSunTimeDisplay() {
        const hours = Math.floor(this.sunTime);
        const minutes = Math.round((this.sunTime - hours) * 60);
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const displayMinutes = String(minutes).padStart(2, '0');

        const timeDisplay = document.getElementById('sun-time-display');
        if (timeDisplay) {
            timeDisplay.textContent = `${displayHours}:${displayMinutes} ${ampm}`;
        }
    }

    /**
     * Update section cut view when masses change
     */
    updateSectionView() {
        if (this.sectionCutView && this.sectionCutView.canvas && this.sectionCutView.isVisible) {
            this.sectionCutView.redraw();
        }
    }

    /**
     * Cleanup on page unload
     */
    dispose() {
        this.sceneManager.dispose();
        this.cameraController.dispose();
        this.massManager.dispose();
        this.selectionManager.dispose();
        this.sectionCutView.dispose();
    }
}

// Initialize editor when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    try {
        console.log('🚀 Initializing 3D Massing Editor...');
        window.massingEditor = new MassingEditor();
        console.log('✅ Editor initialized successfully!');

        // Cleanup on unload
        window.addEventListener('beforeunload', () => {
            if (window.massingEditor) {
                window.massingEditor.dispose();
            }
        });
    } catch (error) {
        console.error('❌ Failed to initialize editor:', error);
        console.error(error.stack);
        document.body.innerHTML = `<div style="color:red; padding:20px; font-family:monospace;">
            <h2>Error Loading Editor</h2>
            <p>${error.message}</p>
            <p>Check browser console (F12) for details</p>
        </div>`;
    }
});
