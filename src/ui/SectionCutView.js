/**
 * SectionCutView
 *
 * Renders a 2D orthographic top-down plan view of all masses
 * Shows filled rectangles with dimension labels
 */
export class SectionCutView {
    constructor(massManager, selectionManager) {
        this.massManager = massManager;
        this.selectionManager = selectionManager;
        this.canvas = document.getElementById('section-cut-canvas');

        // Add null check for canvas element
        if (!this.canvas) {
            console.error('SectionCutView: Canvas element #section-cut-canvas not found');
            return;
        }

        this.ctx = this.canvas.getContext('2d');
        this.isVisible = false;

        // Setup canvas
        this.canvasWidth = 500;
        this.canvasHeight = 500;
        this.canvas.width = this.canvasWidth;
        this.canvas.height = this.canvasHeight;
    }

    /**
     * Toggle visibility
     */
    toggle() {
        if (!this.canvas) {
            console.error('SectionCutView: Canvas not initialized');
            return;
        }
        this.isVisible = !this.isVisible;
        this.canvas.style.display = this.isVisible ? 'block' : 'none';
        if (this.isVisible) {
            this.redraw();
        }
    }

    /**
     * Redraw the plan view
     */
    redraw() {
        if (!this.isVisible) return;
        if (!this.canvas || !this.ctx) {
            console.error('SectionCutView: Canvas not initialized');
            return;
        }

        const ctx = this.ctx;
        const masses = this.massManager.getAllMasses();

        // Clear canvas with white background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

        // Draw border
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, this.canvasWidth, this.canvasHeight);

        if (masses.length === 0) {
            ctx.fillStyle = '#999';
            ctx.font = 'bold 18px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('No masses to display', this.canvasWidth / 2, this.canvasHeight / 2);
            return;
        }

        // Calculate bounds of all masses
        let minX = Infinity, maxX = -Infinity;
        let minZ = Infinity, maxZ = -Infinity;

        masses.forEach(mass => {
            const x = mass.mesh.position.x;
            const z = mass.mesh.position.z;
            const w = mass.width / 2;
            const d = mass.depth / 2;

            minX = Math.min(minX, x - w);
            maxX = Math.max(maxX, x + w);
            minZ = Math.min(minZ, z - d);
            maxZ = Math.max(maxZ, z + d);
        });

        // Handle single mass case
        if (minX === maxX) maxX += 1;
        if (minZ === maxZ) maxZ += 1;

        // Add padding
        const padding = 5;
        const totalRangeX = maxX - minX + padding * 2;
        const totalRangeZ = maxZ - minZ + padding * 2;

        // Leave space for title and scale
        const drawAreaWidth = this.canvasWidth - 40;
        const drawAreaHeight = this.canvasHeight - 60;

        // Calculate scale to fit canvas
        const scaleX = drawAreaWidth / totalRangeX;
        const scaleZ = drawAreaHeight / totalRangeZ;
        const scale = Math.min(scaleX, scaleZ);

        const offsetX = 20 + (drawAreaWidth - totalRangeX * scale) / 2;
        const offsetY = 50 + (drawAreaHeight - totalRangeZ * scale) / 2;

        // Draw grid background
        ctx.fillStyle = '#f5f5f5';
        ctx.fillRect(offsetX, offsetY, totalRangeX * scale, totalRangeZ * scale);

        // Draw title
        ctx.fillStyle = '#333333';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Plan View (Top-Down)', 10, 25);

        // Draw masses
        masses.forEach(mass => {
            const x = mass.mesh.position.x;
            const z = mass.mesh.position.z;
            const w = mass.width;
            const d = mass.depth;

            // Convert world coordinates to canvas coordinates
            const canvasX = offsetX + (x - w / 2 - minX + padding) * scale;
            const canvasZ = offsetY + (z - d / 2 - minZ + padding) * scale;
            const canvasW = w * scale;
            const canvasD = d * scale;

            // Check if mass is selected
            const isSelected = this.selectionManager.isSelected(mass.id);

            // Check for overlaps
            const overlaps = this.massManager.getOverlapStatus();
            const isOverlapping = overlaps.some(pair =>
                pair[0] === mass.id || pair[1] === mass.id
            );

            // Set colors based on state
            if (isOverlapping) {
                ctx.fillStyle = 'rgba(255, 100, 100, 0.5)';
                ctx.strokeStyle = '#cc0000';
            } else if (isSelected) {
                ctx.fillStyle = 'rgba(255, 170, 0, 0.4)';
                ctx.strokeStyle = '#ff8800';
            } else {
                ctx.fillStyle = 'rgba(100, 150, 255, 0.3)';
                ctx.strokeStyle = '#3366ff';
            }

            // Draw rectangle
            ctx.lineWidth = isSelected ? 3 : 2;
            ctx.fillRect(canvasX, canvasZ, canvasW, canvasD);
            ctx.strokeRect(canvasX, canvasZ, canvasW, canvasD);

            // Draw dimensions labels (only if rectangle is large enough)
            if (canvasW > 20 && canvasD > 20) {
                ctx.fillStyle = '#000000';
                ctx.font = 'bold 10px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

                // Width label (top)
                ctx.fillText(`${mass.width.toFixed(1)}m`, canvasX + canvasW / 2, canvasZ - 6);

                // Depth label (left side, rotated)
                ctx.save();
                ctx.translate(canvasX - 8, canvasZ + canvasD / 2);
                ctx.rotate(-Math.PI / 2);
                ctx.fillText(`${mass.depth.toFixed(1)}m`, 0, 0);
                ctx.restore();
            }

            // Draw mass name in center
            ctx.fillStyle = '#000000';
            ctx.font = '9px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(mass.name, canvasX + canvasW / 2, canvasZ + canvasD / 2);
        });

        // Draw scale and legend at bottom
        ctx.fillStyle = '#333333';
        ctx.font = '9px sans-serif';
        ctx.textAlign = 'left';
        const pixelsPerMeter = scale;
        ctx.fillText(`1m = ${pixelsPerMeter.toFixed(1)}px | Grid: 70m × 56m`, 10, this.canvasHeight - 8);

        // Draw legend
        ctx.fillStyle = '#3366ff';
        ctx.fillRect(this.canvasWidth - 110, this.canvasHeight - 28, 10, 10);
        ctx.fillStyle = '#333';
        ctx.font = '9px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Unselected', this.canvasWidth - 95, this.canvasHeight - 20);

        ctx.fillStyle = '#ff8800';
        ctx.fillRect(this.canvasWidth - 110, this.canvasHeight - 15, 10, 10);
        ctx.fillStyle = '#333';
        ctx.fillText('Selected', this.canvasWidth - 95, this.canvasHeight - 7);
    }

    /**
     * Cleanup
     */
    dispose() {
        this.isVisible = false;
        this.canvas.style.display = 'none';
    }
}

