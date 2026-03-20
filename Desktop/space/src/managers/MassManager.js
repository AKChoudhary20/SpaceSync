import * as THREE from 'three';
import { GridSnap } from '../utils/GridSnap.js';

/**
 * MassManager
 *
 * Manages:
 * - Creating and destroying mass objects (building blocks)
 * - Storing mass data (dimensions, position, color)
 * - Updating mass geometry and properties
 * - Tracking mass relationships (parent/child stacking)
 */
export class MassManager {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        this.masses = []; // Array of mass objects
        this.gridSnap = new GridSnap(1);
        this.massId = 0;
    }

    /**
     * Create a new mass (building block)
     * @param {Vector3} position - World position
     * @param {Object} dimensions - {width, depth, height}
     * @param {string} color - Hex color
     * @returns {Object} mass object with THREE.Mesh
     */
    createMass(position, dimensions = {}, color = null) {
        const width = dimensions.width || 10;
        const depth = dimensions.depth || 10;
        const height = dimensions.height || 3;

        // Snap XZ to grid, but preserve Y for stacking (DON'T use snapPosition which floors Y!)
        const snappedX = this.gridSnap.snap(position.x);
        const snappedZ = this.gridSnap.snap(position.z);
        const yPosition = position.y; // Keep Y exact - don't snap!

        // Generate color if not provided
        if (!color) {
            color = this.generateMutedColor();
        }

        // Create geometry and material
        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.7,
            metalness: 0.1
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // Position: mesh center is at position (y is center height)
        // For ground-based building: position.y = 0, so center = height/2
        // For stacked building: position.y = calculated center, use as-is
        const finalY = yPosition < 0.5 ? (height / 2) : yPosition;
        mesh.position.set(snappedX, finalY, snappedZ);

        console.log(`createMass: input=(${position.x}, ${position.y}, ${position.z}) -> final=(${snappedX}, ${finalY}, ${snappedZ})`);

        // Create mass metadata object
        const mass = {
            id: this.massId++,
            name: this.generateMassName(), // Auto-name as Block A, B, C...
            mesh: mesh,
            width: width,
            depth: depth,
            height: height,
            color: color,
            originalMaterial: material, // Store original material for overlap highlighting
            createdAt: Date.now(),
            isSelected: false
        };

        // Store reference on mesh for quick lookup
        mesh.userData.massId = mass.id;

        this.masses.push(mass);
        this.sceneManager.add(mesh);

        return mass;
    }

    /**
     * Update mass dimensions
     * Height adjustment keeps the bottom face fixed
     */
    updateMassDimensions(massId, width, depth, height) {
        const mass = this.getMassById(massId);
        if (!mass) return;

        // Clamp minimum size
        width = Math.max(1, width);
        depth = Math.max(1, depth);
        height = Math.max(1, height);

        const oldHeight = mass.height;
        const heightDelta = height - oldHeight;

        // Update mesh geometry
        mass.mesh.geometry.dispose();
        const newGeometry = new THREE.BoxGeometry(width, height, depth);
        mass.mesh.geometry = newGeometry;

        // Adjust Y position to keep bottom fixed
        // Bottom surface was at y = (oldHeight / 2)
        // New bottom should be at same y, so center moves by heightDelta / 2
        mass.mesh.position.y += heightDelta / 2;

        // Update mass data
        mass.width = width;
        mass.depth = depth;
        mass.height = height;
    }

    /**
     * Update mass position
     */
    updateMassPosition(massId, position) {
        const mass = this.getMassById(massId);
        if (!mass) return;

        const snappedPos = this.gridSnap.snapPosition(position);
        mass.mesh.position.x = snappedPos.x;
        mass.mesh.position.z = snappedPos.z;
    }

    /**
     * Delete a mass
     */
    deleteMass(massId) {
        const index = this.masses.findIndex(m => m.id === massId);
        if (index === -1) return;

        const mass = this.masses[index];
        this.sceneManager.remove(mass.mesh);
        mass.mesh.geometry.dispose();
        mass.mesh.material.dispose();

        this.masses.splice(index, 1);
    }

    /**
     * Get mass by ID
     */
    getMassById(massId) {
        return this.masses.find(m => m.id === massId);
    }

    /**
     * Get mass by mesh
     */
    getMassByMesh(mesh) {
        return this.masses.find(m => m.mesh === mesh);
    }

    /**
     * Get all masses
     */
    getAllMasses() {
        return [...this.masses];
    }

    /**
     * Get all mass meshes
     */
    getAllMashesMeshes() {
        return this.masses.map(m => m.mesh);
    }

    /**
     * Calculate total footprint area (sum of width * depth)
     */
    getTotalFootprint() {
        return this.masses.reduce((sum, mass) => {
            return sum + (mass.width * mass.depth);
        }, 0);
    }

    /**
     * Calculate total floor area
     * Floors = height / 3, FloorArea = footprint * floors
     */
    getTotalFloorArea() {
        return this.masses.reduce((sum, mass) => {
            const floors = Math.ceil(mass.height / 3);
            const floorArea = (mass.width * mass.depth) * floors;
            return sum + floorArea;
        }, 0);
    }

    /**
     * Generate auto-name for mass (Block A, Block B, etc)
     */
    generateMassName() {
        const blockNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
        const letter = blockNames[this.masses.length % blockNames.length];
        const sequence = Math.floor(this.masses.length / blockNames.length);
        return `Block ${letter}${sequence > 0 ? sequence : ''}`;
    }

    /**
     * Rename a mass
     */
    renameMass(id, newName) {
        const mass = this.getMassById(id);
        if (mass) {
            mass.name = newName;
            return true;
        }
        return false;
    }

    /**
     * Check if two masses overlap in XZ plane (AABB collision)
     */
    checkMassesOverlap(mass1, mass2) {
        const minX1 = mass1.mesh.position.x - mass1.width / 2;
        const maxX1 = mass1.mesh.position.x + mass1.width / 2;
        const minZ1 = mass1.mesh.position.z - mass1.depth / 2;
        const maxZ1 = mass1.mesh.position.z + mass1.depth / 2;

        const minX2 = mass2.mesh.position.x - mass2.width / 2;
        const maxX2 = mass2.mesh.position.x + mass2.width / 2;
        const minZ2 = mass2.mesh.position.z - mass2.depth / 2;
        const maxZ2 = mass2.mesh.position.z + mass2.depth / 2;

        return !(maxX1 < minX2 || minX1 > maxX2 || maxZ1 < minZ2 || minZ1 > maxZ2);
    }

    /**
     * Get all overlapping mass pairs
     */
    getOverlapStatus() {
        const overlaps = [];
        for (let i = 0; i < this.masses.length; i++) {
            for (let j = i + 1; j < this.masses.length; j++) {
                if (this.checkMassesOverlap(this.masses[i], this.masses[j])) {
                    overlaps.push([this.masses[i].id, this.masses[j].id]);
                }
            }
        }
        return overlaps;
    }

    /**
     * Export all masses as JSON for IFC-style export
     */
    exportToJSON() {
        return this.masses.map(mass => ({
            id: mass.id,
            name: mass.name,
            position: {
                x: Math.round(mass.mesh.position.x * 100) / 100,
                y: Math.round(mass.mesh.position.y * 100) / 100,
                z: Math.round(mass.mesh.position.z * 100) / 100
            },
            dimensions: {
                width: mass.width,
                depth: mass.depth,
                height: mass.height
            },
            floors: Math.ceil(mass.height / 3),
            footprintArea: Math.round(mass.width * mass.depth * 100) / 100,
            floorArea: Math.round(mass.width * mass.depth * Math.ceil(mass.height / 3) * 100) / 100
        }));
    }

    /**
     * Clear all masses
     */
    clear() {
        this.masses.forEach(mass => {
            this.sceneManager.remove(mass.mesh);
            mass.mesh.geometry.dispose();
            mass.mesh.material.dispose();
        });
        this.masses = [];
    }

    /**
     * Generate random muted color
     */
    generateMutedColor() {
        const hue = Math.random() * 360;
        const saturation = 40 + Math.random() * 20; // 40-60%
        const lightness = 50 + Math.random() * 15; // 50-65%
        return new THREE.Color(`hsl(${hue}, ${saturation}%, ${lightness}%)`);
    }

    /**
     * Cleanup
     */
    dispose() {
        this.clear();
    }
}
