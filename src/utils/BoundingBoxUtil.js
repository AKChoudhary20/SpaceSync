import * as THREE from 'three';

/**
 * BoundingBoxUtil
 *
 * Provides bounding box utilities for:
 * - Computing bounding boxes for meshes
 * - Finding stack height (top surface of geometry)
 * - AABB collision detection
 * - Footprint calculations
 */
export class BoundingBoxUtil {
    /**
     * Get bounding box for a mesh (in world coordinates)
     */
    static getBoundingBox(mesh) {
        const box = new THREE.Box3();
        box.setFromObject(mesh);
        return box;
    }

    /**
     * Get bounding box dimensions
     */
    static getBoxDimensions(mesh) {
        const box = this.getBoundingBox(mesh);
        const size = new THREE.Vector3();
        box.getSize(size);
        return {
            width: size.x,
            height: size.y,
            depth: size.z,
            center: box.getCenter(new THREE.Vector3()),
            min: box.min.clone(),
            max: box.max.clone()
        };
    }

    /**
     * Get the Y-position of the top surface of a mesh
     * Useful for stacking objects
     */
    static getTopSurfaceY(mesh) {
        const box = this.getBoundingBox(mesh);
        return box.max.y;
    }

    /**
     * Check AABB collision between two meshes
     */
    static checkCollision(meshA, meshB) {
        const boxA = this.getBoundingBox(meshA);
        const boxB = this.getBoundingBox(meshB);
        return boxA.intersectsBox(boxB);
    }

    /**
     * Get all overlapping meshes
     */
    static getOverlappingMeshes(mesh, allMeshes) {
        return allMeshes.filter(m => m !== mesh && this.checkCollision(mesh, m));
    }

    /**
     * Get the highest point in a set of meshes
     */
    static getHighestPoint(meshes) {
        let maxY = 0;
        meshes.forEach(mesh => {
            const topY = this.getTopSurfaceY(mesh);
            if (topY > maxY) {
                maxY = topY;
            }
        });
        return maxY;
    }

    /**
     * Calculate footprint area (width * depth in XZ plane)
     */
    static getFootprint(mesh) {
        const dims = this.getBoxDimensions(mesh);
        return dims.width * dims.depth;
    }

    /**
     * Get all dimensions as object
     */
    static getDimensions(mesh) {
        const box = this.getBoundingBox(mesh);
        return {
            width: box.max.x - box.min.x,
            height: box.max.y - box.min.y,
            depth: box.max.z - box.min.z
        };
    }
}
