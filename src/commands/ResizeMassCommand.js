/**
 * ResizeMassCommand
 *
 * Command to resize a mass
 * Stores original dimensions for undo
 */
export class ResizeMassCommand {
    constructor(massManager, massId, newWidth, newDepth, newHeight) {
        this.massManager = massManager;
        this.massId = massId;
        this.newWidth = newWidth;
        this.newDepth = newDepth;
        this.newHeight = newHeight;

        // Store original dimensions
        const mass = massManager.getMassById(massId);
        if (!mass) {
            console.warn(`ResizeMassCommand: Mass with ID ${massId} not found`);
            this.oldWidth = newWidth;
            this.oldDepth = newDepth;
            this.oldHeight = newHeight;
        } else {
            this.oldWidth = mass.width;
            this.oldDepth = mass.depth;
            this.oldHeight = mass.height;
        }
    }

    execute() {
        this.massManager.updateMassDimensions(
            this.massId,
            this.newWidth,
            this.newDepth,
            this.newHeight
        );
    }

    undo() {
        this.massManager.updateMassDimensions(
            this.massId,
            this.oldWidth,
            this.oldDepth,
            this.oldHeight
        );
    }
}
