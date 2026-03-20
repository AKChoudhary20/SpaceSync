/**
 * DeleteMassCommand
 *
 * Command to delete one or more masses
 * Stores mass state for undo
 */
export class DeleteMassCommand {
    constructor(massManager, massIds) {
        this.massManager = massManager;
        this.massIds = Array.isArray(massIds) ? massIds : [massIds];
        this.savedMasses = []; // Store mass data for undo
    }

    execute() {
        // Save mass data before deletion
        this.savedMasses = this.massIds.map(massId => {
            const mass = this.massManager.getMassById(massId);
            if (!mass) {
                console.warn(`DeleteMassCommand: Mass with ID ${massId} not found`);
                return null;
            }
            return {
                id: mass.id,
                position: {
                    x: mass.mesh.position.x,
                    y: mass.mesh.position.y,
                    z: mass.mesh.position.z
                },
                dimensions: {
                    width: mass.width,
                    depth: mass.depth,
                    height: mass.height
                },
                color: mass.color
            };
        }).filter(data => data !== null); // Remove null entries

        // Delete masses
        this.massIds.forEach(massId => {
            this.massManager.deleteMass(massId);
        });
    }

    undo() {
        // Recreate masses from saved data
        this.savedMasses.forEach(data => {
            this.massManager.createMass(data.position, data.dimensions, data.color);
        });
    }
}
