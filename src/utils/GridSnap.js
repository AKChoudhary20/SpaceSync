/**
 * GridSnap
 *
 * Utility for snapping positions and dimensions to grid
 * Ensures clean architectural alignment
 */
export class GridSnap {
    constructor(gridSize = 1) {
        this.gridSize = gridSize;
    }

    /**
     * Snap a number to the nearest grid
     */
    snap(value) {
        return Math.round(value / this.gridSize) * this.gridSize;
    }

    /**
     * Snap a Vector3 position
     */
    snapVector3(vec3) {
        vec3.x = this.snap(vec3.x);
        vec3.y = this.snap(vec3.y);
        vec3.z = this.snap(vec3.z);
        return vec3;
    }

    /**
     * Snap position to grid with optional floor/ceiling
     */
    snapPosition(position, floor = true) {
        const snapped = {
            x: this.snap(position.x),
            z: this.snap(position.z),
            y: floor ? Math.floor(position.y / this.gridSize) * this.gridSize : this.snap(position.y)
        };
        return snapped;
    }

    /**
     * Snap dimensions
     */
    snapDimension(dimension) {
        return Math.max(this.gridSize, this.snap(dimension));
    }
}
