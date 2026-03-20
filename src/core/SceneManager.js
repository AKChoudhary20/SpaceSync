import * as THREE from 'three';

/**
 * SceneManager
 *
 * Responsible for:
 * - Creating and configuring the Three.js scene
 * - Setting up renderer with proper settings
 * - Managing scene composition (lights, helpers, ground)
 * - Handling window resize events
 * - Providing disposal cleanup
 */
export class SceneManager {
    constructor(containerElement) {
        this.container = containerElement;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0e27); // Dark navy to match space theme

        this.renderer = this.createRenderer();
        this.camera = null; // Set by CameraController

        // Scene constants
        this.GROUND_WIDTH = 70;
        this.GROUND_DEPTH = 56;
        this.GRID_SIZE = 1;

        this.setupScene();
        this.onWindowResize = this.onWindowResize.bind(this);
        window.addEventListener('resize', this.onWindowResize);
    }

    /**
     * Create renderer with shadow support
     */
    createRenderer() {
        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: false
        });

        const width = this.container.clientWidth || window.innerWidth;
        const height = this.container.clientHeight || window.innerHeight;
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowShadowMap;

        this.container.appendChild(renderer.domElement);
        return renderer;
    }

    /**
     * Setup scene with ground, grid, and helpers
     */
    setupScene() {
        // Ground plane
        const groundGeometry = new THREE.PlaneGeometry(
            this.GROUND_WIDTH,
            this.GROUND_DEPTH
        );
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0xcccccc,
            roughness: 0.8,
            metalness: 0.1
        });

        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        ground.name = 'ground';
        ground.userData.isGround = true;

        this.scene.add(ground);

        // Grid helper
        const gridHelper = new THREE.GridHelper(
            this.GROUND_WIDTH,
            this.GROUND_WIDTH / this.GRID_SIZE,
            0x888888,
            0xcccccc
        );
        gridHelper.position.y = 0.01; // Slightly above ground
        this.scene.add(gridHelper);

        // Axes helper (X=Red, Y=Green, Z=Blue)
        const axesHelper = new THREE.AxesHelper(15);
        this.scene.add(axesHelper);

        // Fog for depth perception
        this.scene.fog = new THREE.Fog(0x0a0e27, 150, 200); // Match dark space theme
    }

    /**
     * Handle window resize
     */
    onWindowResize() {
        const width = this.container.clientWidth || window.innerWidth;
        const height = this.container.clientHeight || window.innerHeight;

        this.renderer.setSize(width, height);

        if (this.camera) {
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
        }
    }

    /**
     * Add object to scene
     */
    add(object) {
        this.scene.add(object);
    }

    /**
     * Remove object from scene
     */
    remove(object) {
        this.scene.remove(object);
    }

    /**
     * Get ground plane mesh (for raycasting)
     */
    getGround() {
        return this.scene.getObjectByName('ground');
    }

    /**
     * Render the scene
     */
    render() {
        this.renderer.render(this.scene, this.camera);
    }

    /**
     * Cleanup and dispose
     */
    dispose() {
        window.removeEventListener('resize', this.onWindowResize);
        this.renderer.dispose();
        this.container.removeChild(this.renderer.domElement);
    }
}
