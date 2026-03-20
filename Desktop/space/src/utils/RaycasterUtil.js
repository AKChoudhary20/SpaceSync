import * as THREE from 'three';

/**
 * RaycasterUtil
 *
 * Provides raycasting utilities for:
 * - Picking objects from mouse clicks
 * - Ground plane intersection detection
 * - Finding topmost object under cursor
 */
export class RaycasterUtil {
    constructor(camera, scene, renderer = null) {
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.camera = camera;
        this.scene = scene;
        this.renderer = renderer;
    }

    /**
     * Update mouse position in normalized device coordinates
     */
    setMousePosition(clientX, clientY) {
        // Get canvas dimensions from renderer if available
        let rect;
        if (this.renderer?.domElement) {
            rect = this.renderer.domElement.getBoundingClientRect();
        } else {
            rect = {
                left: 0,
                top: 0,
                width: window.innerWidth,
                height: window.innerHeight
            };
        }

        this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    /**
     * Raycast against specific objects
     * Returns array of intersections sorted by distance (closest first)
     */
    raycastObjects(objects) {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(objects, false);
        return intersects;
    }

    /**
     * Get the first intersected object (closest to camera)
     */
    getFirstIntersection(objects) {
        const intersects = this.raycastObjects(objects);
        return intersects.length > 0 ? intersects[0] : null;
    }

    /**
     * Get intersection point on ground plane
     * Returns Vector3 or null if no intersection
     */
    getGroundIntersection(groundMesh) {
        const intersects = this.raycastObjects([groundMesh]);
        if (intersects.length > 0) {
            return intersects[0].point;
        }
        return null;
    }

    /**
     * Get all intersections with a specific object
     */
    raycastSingleObject(object) {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        return this.raycaster.intersectObject(object, true);
    }

    /**
     * Set raycast precision distance
     */
    setRayDistance(near, far) {
        this.raycaster.near = near;
        this.raycaster.far = far;
    }
}
