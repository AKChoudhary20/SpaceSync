/**
 * StatusBar
 *
 * UI component for displaying:
 * - Status messages
 * - FAR (Floor Area Ratio) calculation
 * - Site utilization warning
 */
export class StatusBar {
    constructor(massManager, sceneManager) {
        this.massManager = massManager;
        this.sceneManager = sceneManager;
        this.statusText = document.getElementById('status-text');
        this.farDisplay = document.getElementById('far-display');

        // Calculate SITE_AREA from actual grid dimensions
        this.SITE_AREA = sceneManager.GROUND_WIDTH * sceneManager.GROUND_DEPTH;
        this.FAR_WARNING_THRESHOLD = 2.5;

        this.setStatus('Ready');
    }

    /**
     * Update FAR display
     */
    updateFAR() {
        const footprint = this.massManager.getTotalFootprint();
        const floorArea = this.massManager.getTotalFloorArea();
        const far = this.SITE_AREA > 0 ? floorArea / this.SITE_AREA : 0;

        const farText = far.toFixed(2);
        this.farDisplay.textContent = `FAR: ${farText}`;

        // Show warning if FAR > 2.5
        if (far > this.FAR_WARNING_THRESHOLD) {
            this.farDisplay.classList.add('warning');
        } else {
            this.farDisplay.classList.remove('warning');
        }
    }

    /**
     * Set status message
     */
    setStatus(message) {
        this.statusText.textContent = message;
    }

    /**
     * Update all display elements
     */
    updateDisplay() {
        this.updateFAR();
    }

    /**
     * Show temporary status message
     */
    showTemporaryStatus(message, duration = 2000) {
        const originalStatus = this.statusText.textContent;
        this.setStatus(message);

        setTimeout(() => {
            this.setStatus(originalStatus);
        }, duration);
    }
}
