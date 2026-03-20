/**
 * AddMassCommand
 *
 * Command to add a mass to the scene
 * Implements undo/redo for mass creation
 */
export class AddMassCommand {
    constructor(massManager, position, dimensions, color) {
        this.massManager = massManager;
        this.position = position;
        this.dimensions = dimensions;
        this.color = color;
        this.massId = null;
    }

    execute() {
        const mass = this.massManager.createMass(this.position, this.dimensions, this.color);
        this.massId = mass.id;
    }

    undo() {
        if (this.massId !== null) {
            this.massManager.deleteMass(this.massId);
        }
    }
}
