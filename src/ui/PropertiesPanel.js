import { ResizeMassCommand } from '../commands/ResizeMassCommand.js';
import { DeleteMassCommand } from '../commands/DeleteMassCommand.js';

/**
 * PropertiesPanel
 *
 * UI component for editing selected mass properties
 * - Shows/hides based on selection
 * - Real-time dimension editing
 * - Delete button integration
 */
export class PropertiesPanel {
    constructor(selectionManager, massManager, commandManager) {
        this.selectionManager = selectionManager;
        this.massManager = massManager;
        this.commandManager = commandManager;

        this.panelElement = document.getElementById('properties-panel');
        this.nameInput = document.getElementById('prop-name');
        this.widthInput = document.getElementById('prop-width');
        this.depthInput = document.getElementById('prop-depth');
        this.heightInput = document.getElementById('prop-height');
        this.deleteButton = document.getElementById('delete-btn');
        this.exportButton = document.getElementById('export-btn');

        this.currentMassId = null;
        this.isUpdatingFromCode = false; // Flag to prevent feedback loops

        this.setupEventListeners();
        this.selectionManager.onSelectionChange(
            this.onSelectionChange.bind(this)
        );
    }

    /**
     * Setup input event listeners
     */
    setupEventListeners() {
        this.nameInput.addEventListener('change', () => this.onNameChange());
        this.widthInput.addEventListener('change', () => this.onDimensionChange());
        this.depthInput.addEventListener('change', () => this.onDimensionChange());
        this.heightInput.addEventListener('change', () => this.onDimensionChange());

        this.deleteButton.addEventListener('click', () => this.onDeleteClick());
        this.exportButton.addEventListener('click', () => this.onExportClick());
    }

    /**
     * Handle selection change
     */
    onSelectionChange(selectedIds) {
        if (selectedIds.length === 0) {
            this.hidePanel();
            this.currentMassId = null;
            return;
        }

        // Only show panel if single selection
        if (selectedIds.length === 1) {
            const massId = selectedIds[0];
            this.currentMassId = massId;
            this.showPanel(massId);
        } else {
            // Multi-select: show panel but disabled
            this.panelElement.classList.remove('hidden');
            this.disableInputs(true);
        }
    }

    /**
     * Show panel and populate with mass data
     */
    showPanel(massId) {
        const mass = this.massManager.getMassById(massId);
        if (!mass) return;

        this.isUpdatingFromCode = true;
        this.nameInput.value = mass.name;
        this.widthInput.value = mass.width;
        this.depthInput.value = mass.depth;
        this.heightInput.value = mass.height;
        this.isUpdatingFromCode = false;

        this.disableInputs(false);
        this.panelElement.classList.remove('hidden');
    }

    /**
     * Hide panel
     */
    hidePanel() {
        this.panelElement.classList.add('hidden');
        this.disableInputs(true);
    }

    /**
     * Disable/enable inputs
     */
    disableInputs(disabled) {
        this.nameInput.disabled = disabled;
        this.widthInput.disabled = disabled;
        this.depthInput.disabled = disabled;
        this.heightInput.disabled = disabled;
        this.deleteButton.disabled = disabled;
        this.exportButton.disabled = disabled;
    }

    /**
     * Handle dimension change
     */
    onDimensionChange() {
        if (this.isUpdatingFromCode || !this.currentMassId) return;

        const width = Math.max(1, parseFloat(this.widthInput.value) || 1);
        const depth = Math.max(1, parseFloat(this.depthInput.value) || 1);
        const height = Math.max(1, parseFloat(this.heightInput.value) || 1);

        const command = new ResizeMassCommand(
            this.massManager,
            this.currentMassId,
            width,
            depth,
            height
        );

        this.commandManager.execute(command);

        // Update inputs to reflect actual values (grid-snapped or clamped)
        const mass = this.massManager.getMassById(this.currentMassId);
        if (mass) {
            this.isUpdatingFromCode = true;
            this.widthInput.value = mass.width;
            this.depthInput.value = mass.depth;
            this.heightInput.value = mass.height;
            this.isUpdatingFromCode = false;
        }
    }

    /**
     * Handle name change
     */
    onNameChange() {
        if (this.isUpdatingFromCode || !this.currentMassId) return;

        const newName = this.nameInput.value.trim();
        if (newName) {
            this.massManager.renameMass(this.currentMassId, newName);
        }
    }

    /**
     * Handle delete button click
     */
    onDeleteClick() {
        const selectedIds = this.selectionManager.getSelectedIds();
        if (selectedIds.length === 0) return;

        // Create and execute delete command
        const command = new DeleteMassCommand(this.massManager, selectedIds);
        this.commandManager.execute(command);

        // Clear selection UI
        this.selectionManager.clearSelection();
    }

    /**
     * Handle export button click - downloads JSON file
     */
    onExportClick() {
        const jsonData = this.massManager.exportToJSON();
        const jsonString = JSON.stringify(jsonData, null, 2);

        // Create blob and download
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `masses-${Date.now()}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }
}
