/**
 * PurposeMobile Field Tools - State Management
 * Centralized application state for all tools
 * 
 * @version v2.0-alpha.2
 * @date 251213
 * @author Josh
 * 
 * [NEW - v2.0-alpha.2]
 * This file provides centralized state management for the entire application.
 * All tool data, project information, and UI state is stored here.
 * 
 * Key Changes from v1.0:
 * - Added project-level information (name, stage)
 * - Reorganized tools under 'tools' namespace
 * - Renamed tool properties for clarity (readings → conversions for laser)
 * - Added version tracking
 * - Improved state update mechanism
 * 
 * Dependencies: None (standalone)
 * 
 * Public API:
 * - appState - Main state object
 * - updateState(updates) - Update state with partial updates
 * - resetAllState() - Reset all tool data
 * - resetToolState(toolName) - Reset specific tool
 * - getToolState(toolName) - Get specific tool state
 * - saveStateToLocalStorage() - Persist to localStorage
 * - loadStateFromLocalStorage() - Restore from localStorage
 */

// localStorage configuration
const STATE_KEY = 'purposemobile-app-state-v2';
const STATE_VERSION = '2.0';

/**
 * Application State
 * 
 * Structure:
 * - project: Project-level information
 * - tools: All tool data organized by tool name
 * - ui: UI-specific state
 * - meta: Metadata and version info
 */
export const appState = {
    // Project Information (NEW in v2.0)
    project: {
        name: '',
        stage: '',
        lastModified: null
    },
    
    // Tool Data (Reorganized in v2.0)
    tools: {
        // Pipe Level Check Tool
        pipeLevelCheck: {
            readings: [],
            readingCounter: 0
        },
        
        // Laser Converter Tool (renamed from 'laser')
        laserConverter: {
            conversions: [],  // Changed from 'readings' to 'conversions'
            conversionCounter: 0
        },
        
        // Regrade Tool
        regrade: {
            calculations: [],  // Changed from 'readings' to 'calculations'
            calculationCounter: 0
        },
        
        // Grade Check Tool
        gradeCheck: {
            verifications: [],  // Changed from 'readings' to 'verifications'
            verificationCounter: 0
        },
        
        // Chainage IL Tool
        chainageIL: {
            calculations: [],  // Changed from 'readings' to 'calculations'
            calculationCounter: 0
        },
        
        // General Notes
        generalNotes: {
            notes: [],
            noteCounter: 0
        }
    },
    
    // UI State (NEW in v2.0)
    ui: {
        activeTab: 'pipelevelcheck',
        theme: 'light',
        notifications: []
    },
    
    // Metadata (NEW in v2.0)
    meta: {
        version: STATE_VERSION,
        createdAt: Date.now(),
        lastSaved: null
    }
};

/**
 * Update state with partial updates
 * Performs deep merge for nested objects
 * 
 * @param {Object} updates - Partial state updates
 * @returns {Object} Updated state
 * 
 * @example
 * updateState({
 *   project: { name: 'New Project' }
 * });
 */
export function updateState(updates) {
    try {
        // Deep merge updates into state
        if (updates.project) {
            Object.assign(appState.project, updates.project);
            appState.project.lastModified = Date.now();
        }
        
        if (updates.tools) {
            Object.keys(updates.tools).forEach(toolName => {
                if (appState.tools[toolName]) {
                    Object.assign(appState.tools[toolName], updates.tools[toolName]);
                }
            });
        }
        
        if (updates.ui) {
            Object.assign(appState.ui, updates.ui);
        }
        
        // Update metadata
        appState.meta.lastSaved = Date.now();
        
        // Auto-save to localStorage
        saveStateToLocalStorage();
        
        return appState;
        
    } catch (error) {
        console.error('Error updating state:', error);
        throw error;
    }
}

/**
 * Reset all tool data to initial state
 * Preserves project information
 * 
 * @returns {Object} Reset state
 */
export function resetAllState() {
    try {
        // Reset all tools
        appState.tools.pipeLevelCheck = { readings: [], readingCounter: 0 };
        appState.tools.laserConverter = { conversions: [], conversionCounter: 0 };
        appState.tools.regrade = { calculations: [], calculationCounter: 0 };
        appState.tools.gradeCheck = { verifications: [], verificationCounter: 0 };
        appState.tools.chainageIL = { calculations: [], calculationCounter: 0 };
        appState.tools.generalNotes = { notes: [], noteCounter: 0 };
        
        // Update metadata
        appState.meta.lastSaved = Date.now();
        
        // Save to localStorage
        saveStateToLocalStorage();
        
        console.log('✅ All tool data reset');
        return appState;
        
    } catch (error) {
        console.error('Error resetting state:', error);
        throw error;
    }
}

/**
 * Reset specific tool state
 * 
 * @param {string} toolName - Name of tool to reset
 * @returns {Object} Tool state after reset
 */
export function resetToolState(toolName) {
    try {
        if (!appState.tools[toolName]) {
            console.warn(`Tool "${toolName}" not found`);
            return null;
        }
        
        // Determine data array name based on tool
        const dataKey = toolName === 'generalNotes' ? 'notes' :
                       toolName === 'laserConverter' ? 'conversions' :
                       toolName === 'pipeLevelCheck' ? 'readings' :
                       'calculations';
        
        const counterKey = dataKey.slice(0, -1) + 'Counter';
        
        // Reset tool
        appState.tools[toolName] = {
            [dataKey]: [],
            [counterKey]: 0
        };
        
        // Update metadata
        appState.meta.lastSaved = Date.now();
        
        // Save to localStorage
        saveStateToLocalStorage();
        
        console.log(`✅ ${toolName} reset`);
        return appState.tools[toolName];
        
    } catch (error) {
        console.error(`Error resetting ${toolName}:`, error);
        throw error;
    }
}

/**
 * Get specific tool state
 * 
 * @param {string} toolName - Name of tool
 * @returns {Object} Tool state or null
 */
export function getToolState(toolName) {
    return appState.tools[toolName] || null;
}

/**
 * Save state to localStorage
 * Debounced to prevent excessive writes
 * 
 * @returns {boolean} Success status
 */
let saveTimeout = null;
export function saveStateToLocalStorage() {
    try {
        // Clear existing timeout
        if (saveTimeout) {
            clearTimeout(saveTimeout);
        }
        
        // Debounce save by 500ms
        saveTimeout = setTimeout(() => {
            try {
                const stateToSave = JSON.stringify(appState);
                localStorage.setItem(STATE_KEY, stateToSave);
                console.log('💾 State saved to localStorage');
            } catch (e) {
                console.error('localStorage save failed:', e);
                
                if (e.name === 'QuotaExceededError') {
                    console.warn('⚠️ localStorage quota exceeded');
                    // Could trigger cleanup or warning to user
                }
            }
        }, 500);
        
        return true;
        
    } catch (error) {
        console.error('Error in saveStateToLocalStorage:', error);
        return false;
    }
}

/**
 * Load state from localStorage
 * Merges saved state with current state
 * 
 * @returns {Object} Loaded state or current state
 */
export function loadStateFromLocalStorage() {
    try {
        const savedState = localStorage.getItem(STATE_KEY);
        
        if (!savedState) {
            console.log('No saved state found');
            return appState;
        }
        
        const parsed = JSON.parse(savedState);
        
        // Verify version compatibility
        if (parsed.meta?.version !== STATE_VERSION) {
            console.warn('State version mismatch - using default state');
            return appState;
        }
        
        // Merge saved state
        if (parsed.project) {
            Object.assign(appState.project, parsed.project);
        }
        
        if (parsed.tools) {
            Object.keys(parsed.tools).forEach(toolName => {
                if (appState.tools[toolName]) {
                    Object.assign(appState.tools[toolName], parsed.tools[toolName]);
                }
            });
        }
        
        if (parsed.ui) {
            Object.assign(appState.ui, parsed.ui);
        }
        
        console.log('✅ State loaded from localStorage');
        return appState;
        
    } catch (error) {
        console.error('Error loading state:', error);
        return appState;
    }
}

/**
 * Clear all saved state from localStorage
 * 
 * @returns {boolean} Success status
 */
export function clearSavedState() {
    try {
        localStorage.removeItem(STATE_KEY);
        console.log('✅ Saved state cleared');
        return true;
    } catch (error) {
        console.error('Error clearing saved state:', error);
        return false;
    }
}

/**
 * Export state for backup/sharing
 * 
 * @returns {string} JSON string of current state
 */
export function exportState() {
    try {
        return JSON.stringify(appState, null, 2);
    } catch (error) {
        console.error('Error exporting state:', error);
        return null;
    }
}

/**
 * Import state from backup
 * 
 * @param {string} stateJSON - JSON string of state
 * @returns {boolean} Success status
 */
export function importState(stateJSON) {
    try {
        const parsed = JSON.parse(stateJSON);
        
        // Validate structure
        if (!parsed.tools || !parsed.project) {
            throw new Error('Invalid state structure');
        }
        
        // Replace current state
        Object.assign(appState.project, parsed.project);
        Object.assign(appState.tools, parsed.tools);
        
        if (parsed.ui) {
            Object.assign(appState.ui, parsed.ui);
        }
        
        // Update metadata
        appState.meta.lastSaved = Date.now();
        
        // Save to localStorage
        saveStateToLocalStorage();
        
        console.log('✅ State imported successfully');
        return true;
        
    } catch (error) {
        console.error('Error importing state:', error);
        return false;
    }
}

// Auto-load state on module initialization
loadStateFromLocalStorage();
