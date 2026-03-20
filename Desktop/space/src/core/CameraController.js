import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * CameraController
 *
 * Manages:
 * - Perspective camera setup
 * - OrbitControls for interactive navigation
 * - Camera constraints (top-down view focus)
 */
export class CameraController {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        this.camera = this.createCamera();
        this.controls = this.createControls();

        sceneManager.camera = this.camera;
    }

    /**
     * Create perspective camera with architectural view
     */
    createCamera() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const camera = new THREE.PerspectiveCamera(
            75, // FOV
            width / height,
            0.1,
            1000
        );

        // Positioned for top-down architectural view - centered on larger grid
        camera.position.set(35, 50, 28);
        camera.lookAt(35, 0, 28);

        return camera;
    }

    /**
     * Create OrbitControls with appropriate settings
     */
    createControls() {
        const controls = new OrbitControls(
            this.camera,
            this.sceneManager.renderer.domElement
        );

        // Smooth orbital movement
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;

        // Restrict vertical rotation to maintain top-down feel
        controls.minPolarAngle = Math.PI / 6; // 30 degrees (don't go below)
        controls.maxPolarAngle = Math.PI / 2; // 90 degrees (straight down limit)

        // Set target to site center
        controls.target.set(35, 0, 28);
        controls.update();

        // Zoom constraints
        controls.minDistance = 5;
        controls.maxDistance = 120;

        // Auto-rotate disabled (user controls)
        controls.autoRotate = false;

        return controls;
    }

    /**
     * Update controls (call in animation loop)
     */
    update() {
        this.controls.update();
    }

    /**
     * Reset camera to initial position
     */
    reset() {
        this.camera.position.set(35, 50, 28);
        this.camera.lookAt(35, 0, 28);
        this.controls.target.set(35, 0, 28);
        this.controls.update();
    }

    /**
     * Cleanup
     */
    dispose() {
        this.controls.dispose();
    }
}
