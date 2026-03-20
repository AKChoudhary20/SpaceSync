/**
 * CommandManager
 *
 * Manages command execution and history
 * - Executes commands
 * - Tracks undo/redo stacks
 * - Maintains history limit
 */
export class CommandManager {
    constructor(maxHistorySize = 20) {
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistorySize = maxHistorySize;
        this.historyChangeCallbacks = [];
    }

    /**
     * Execute a command and push to undo stack
     */
    execute(command) {
        command.execute();
        this.undoStack.push(command);

        // Clear redo stack when new command executed
        this.redoStack = [];

        // Maintain history size limit
        if (this.undoStack.length > this.maxHistorySize) {
            this.undoStack.shift();
        }

        this.triggerHistoryChange();
    }

    /**
     * Undo last command
     */
    undo() {
        if (this.undoStack.length === 0) return false;

        const command = this.undoStack.pop();
        command.undo();
        this.redoStack.push(command);

        this.triggerHistoryChange();
        return true;
    }

    /**
     * Redo last undone command
     */
    redo() {
        if (this.redoStack.length === 0) return false;

        const command = this.redoStack.pop();
        command.execute();
        this.undoStack.push(command);

        this.triggerHistoryChange();
        return true;
    }

    /**
     * Check if undo is possible
     */
    canUndo() {
        return this.undoStack.length > 0;
    }

    /**
     * Check if redo is possible
     */
    canRedo() {
        return this.redoStack.length > 0;
    }

    /**
     * Clear all history
     */
    clear() {
        this.undoStack = [];
        this.redoStack = [];
        this.triggerHistoryChange();
    }

    /**
     * Register history change callback
     */
    onHistoryChange(callback) {
        this.historyChangeCallbacks.push(callback);
    }

    /**
     * Trigger history change callbacks
     */
    triggerHistoryChange() {
        this.historyChangeCallbacks.forEach(callback => {
            callback({
                canUndo: this.canUndo(),
                canRedo: this.canRedo(),
                undoCount: this.undoStack.length,
                redoCount: this.redoStack.length
            });
        });
    }
}
