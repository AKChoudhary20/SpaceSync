import * as THREE from 'three';

/**
 * LightManager
 *
 * Manages:
 * - Directional light (sun) with shadow casting
 * - Ambient light for fill
 * - Shadow map configuration
 */
export class LightManager {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        this.setupLighting();
    }

    /**
     * Setup scene lighting with shadows
     */
    setupLighting() {
        // Ambient light for base illumination
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.sceneManager.scene.add(ambientLight);

        // Directional light (sun) - positioned from top-right
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(40, 40, 30);
        directionalLight.castShadow = true;

        // Configure shadow map
        const shadowMapSize = 2048;
        directionalLight.shadow.mapSize.width = shadowMapSize;
        directionalLight.shadow.mapSize.height = shadowMapSize;
        directionalLight.shadow.camera.left = -60;
        directionalLight.shadow.camera.right = 60;
        directionalLight.shadow.camera.top = 60;
        directionalLight.shadow.camera.bottom = -60;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 200;
        directionalLight.shadow.bias = -0.001; // Reduce shadow acne

        this.sceneManager.scene.add(directionalLight);
        this.directionalLight = directionalLight;
    }

    /**
     * Update light direction (useful for dynamic lighting)
     */
    setLightDirection(x, y, z) {
        this.directionalLight.position.set(x, y, z);
    }

    /**
     * Cleanup
     */
    dispose() {
        // Three.js handles light disposal automatically
    }
}
