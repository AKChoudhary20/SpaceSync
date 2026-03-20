import * as THREE from 'three';

/**
 * SelectionManager
 *
 * Manages:
 * - Single and multi-selection of masses
 * - Visual feedback (highlighting)
 * - Selection state and callbacks
 * - Multi-selection bounding box visualization
 */
export class SelectionManager {
    constructor(massManager) {
        this.massManager = massManager;
        this.selectedMasses = new Set(); // Set of mass IDs
        this.selectionCallbacks = [];
        this.highlightedMaterial = new THREE.MeshStandardMaterial({
            color: 0xffaa00,
            emissive: 0xff8800,
            emissiveIntensity: 0.5,
            roughness: 0.5,
            metalness: 0.3
        });

        this.groupBoundingBox = null; // Multi-selection bounding box
    }

    /**
     * Select a single mass (clear previous selection)
     */
    selectMass(massId) {
        this.clearSelection();
        this.addToSelection(massId);
    }

    /**
     * Add mass to selection
     */
    addToSelection(massId) {
        if (massId === null || massId === undefined) return;

        const mass = this.massManager.getMassById(massId);
        if (!mass) return;

        // Only add if not already selected
        if (!this.selectedMasses.has(massId)) {
            this.selectedMasses.add(massId);
            this.applyHighlight(mass.mesh, true);
            this.updateSelectionVisuals();
            this.triggerSelectionChange();
        }
    }

    /**
     * Remove mass from selection
     */
    removeFromSelection(massId) {
        if (this.selectedMasses.has(massId)) {
            const mass = this.massManager.getMassById(massId);
            if (mass) {
                this.applyHighlight(mass.mesh, false);
            }
            this.selectedMasses.delete(massId);
            this.updateSelectionVisuals();
            this.triggerSelectionChange();
        }
    }

    /**
     * Clear all selection
     */
    clearSelection() {
        this.selectedMasses.forEach(massId => {
            const mass = this.massManager.getMassById(massId);
            if (mass) {
                this.applyHighlight(mass.mesh, false);
            }
        });
        this.selectedMasses.clear();
        this.removeGroupBoundingBox();
        this.triggerSelectionChange();
    }

    /**
     * Toggle mass selection (add if not selected, remove if selected)
     */
    toggleSelection(massId) {
        if (this.selectedMasses.has(massId)) {
            this.removeFromSelection(massId);
        } else {
            this.addToSelection(massId);
        }
    }

    /**
     * Get count of selected masses
     */
    getSelectionCount() {
        return this.selectedMasses.size;
    }

    /**
     * Get selected mass IDs
     */
    getSelectedIds() {
        return Array.from(this.selectedMasses);
    }

    /**
     * Get selected mass objects
     */
    getSelectedMasses() {
        return this.getSelectedIds().map(id => this.massManager.getMassById(id));
    }

    /**
     * Apply or remove highlight
     */
    applyHighlight(mesh, highlight) {
        const mass = this.massManager.getMassById(mesh.userData.massId);
        if (!mass) return;

        mass.isSelected = highlight;

        if (highlight) {
            // Store original material if not already stored
            if (!mesh.userData.originalMaterial) {
                mesh.userData.originalMaterial = mesh.material;
            }
            mesh.material = this.highlightedMaterial;
        } else {
            // Restore original material (or overlap material if overlapping)
            if (mesh.userData.originalMaterial) {
                mesh.material = mesh.userData.originalMaterial;
            } else if (mass.overlapMaterial) {
                // If mass is overlapping, restore to overlap material
                mesh.material = mass.overlapMaterial;
            }
        }
    }

    /**
     * Update selection visuals (multi-selection box)
     */
    updateSelectionVisuals() {
        if (this.selectedMasses.size === 0) {
            this.removeGroupBoundingBox();
            return;
        }

        if (this.selectedMasses.size > 1) {
            this.showGroupBoundingBox();
        } else {
            this.removeGroupBoundingBox();
        }
    }

    /**
     * Show bounding box for multi-selection
     */
    showGroupBoundingBox() {
        this.removeGroupBoundingBox();

        const masses = this.getSelectedMasses();
        if (masses.length < 2) return;

        // Get bounding box of all selected masses
        const groupBox = new THREE.Box3();
        masses.forEach(mass => {
            groupBox.expandByObject(mass.mesh);
        });

        // Create wireframe box helper
        const helper = new THREE.Box3Helper(groupBox, 0xffaa00);
        this.massManager.sceneManager.add(helper);
        this.groupBoundingBox = helper;
    }

    /**
     * Remove group bounding box
     */
    removeGroupBoundingBox() {
        if (this.groupBoundingBox) {
            this.massManager.sceneManager.remove(this.groupBoundingBox);
            this.groupBoundingBox = null;
        }
    }

    /**
     * Register selection change callback
     */
    onSelectionChange(callback) {
        this.selectionCallbacks.push(callback);
    }

    /**
     * Trigger selection change callbacks
     */
    triggerSelectionChange() {
        const selectedIds = this.getSelectedIds();
        this.selectionCallbacks.forEach(callback => {
            callback(selectedIds);
        });
    }

    /**
     * Check if mass is selected
     */
    isSelected(massId) {
        return this.selectedMasses.has(massId);
    }

    /**
     * Cleanup
     */
    dispose() {
        this.clearSelection();
        this.highlightedMaterial.dispose();
    }
}
