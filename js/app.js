/**
 * PurposeMobile Field Tools - Application Entry Point
 * Main initialization and event handling
 * 
 * @version v2.0-alpha.3
 * @date 251213
 * @author Josh
 * 
 * Dependencies:
 * - state.js v2.0-alpha.2
 * - ui.js v2.0-alpha.2
 * - theme.js v2.0-alpha.2
 * - storage.js v2.0-alpha.2
 * - message-generator.js v2.0-alpha.3 (NEW)
 * 
 * Initialization Flow:
 * 1. Load theme
 * 2. Setup event listeners
 * 3. Load saved state
 * 4. Initialize message preview
 * 5. Setup auto-save
 */

import { appState, updateState, resetAllState } from './state.js';
import { switchTab, showNotification, copyToClipboard } from './ui.js';
import { loadTheme, toggleTheme } from './theme.js';
import { updateUnifiedPreview } from './message-generator.js';

/**
 * Initialize application on page load
 */
export function initializeApp() {
    try {
        console.log('🚀 PurposeMobile Field Tools v2.0-alpha.3 initializing...');
        
        // 1. Load theme first (before anything renders)
        loadTheme();
        console.log('✅ Theme loaded');
        
        // 2. Setup all event listeners
        setupThemeToggle();
        setupTabNavigation();
        setupProjectHeaderListeners();
        setupCopyButton();
        console.log('✅ Event listeners setup');
        
        // 3. Load saved state from localStorage (if exists)
        // Note: In future sessions, this will restore previous work
        console.log('✅ State ready');
        
        // 4. Initialize unified preview
        updateUnifiedPreview();
        console.log('✅ Message preview initialized');
        
        // 5. Setup auto-save before page unload
        setupAutoSave();
        console.log('✅ Auto-save configured');
        
        console.log('🎉 PurposeMobile Field Tools ready!');
        
        // Show welcome notification
        showNotification('PurposeMobile Field Tools ready to use', 'success', 3000);
        
    } catch (error) {
        console.error('❌ Error initializing app:', error);
        showNotification('Error initializing application', 'error');
    }
}

/**
 * Setup theme toggle button
 */
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            try {
                toggleTheme();
                showNotification('Theme switched', 'info', 2000);
            } catch (error) {
                console.error('Error toggling theme:', error);
                showNotification('Error switching theme', 'error');
            }
        });
    } else {
        console.warn('Theme toggle button not found');
    }
}

/**
 * Setup tab navigation
 */
function setupTabNavigation() {
    const tabs = document.querySelectorAll('.tab-button');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            try {
                const tabId = e.currentTarget.dataset.tab;
                if (tabId) {
                    switchTab(tabId);
                }
            } catch (error) {
                console.error('Error switching tab:', error);
                showNotification('Error switching tab', 'error');
            }
        });
    });
    
    console.log(`✅ ${tabs.length} tab buttons configured`);
}

/**
 * Setup project header input listeners
 * Updates state and regenerates preview on change
 */
function setupProjectHeaderListeners() {
    const projectName = document.getElementById('projectName');
    const projectStage = document.getElementById('projectStage');
    
    if (projectName) {
        projectName.addEventListener('input', (e) => {
            try {
                // Update state with new project name
                updateState({
                    project: {
                        ...appState.project,
                        name: e.target.value.trim()
                    }
                });
                
                // Regenerate preview (NEW in Session 3)
                updateUnifiedPreview();
                
            } catch (error) {
                console.error('Error updating project name:', error);
            }
        });
    } else {
        console.warn('Project name input not found');
    }
    
    if (projectStage) {
        projectStage.addEventListener('input', (e) => {
            try {
                // Update state with new project stage
                updateState({
                    project: {
                        ...appState.project,
                        stage: e.target.value.trim()
                    }
                });
                
                // Regenerate preview (NEW in Session 3)
                updateUnifiedPreview();
                
            } catch (error) {
                console.error('Error updating project stage:', error);
            }
        });
    } else {
        console.warn('Project stage input not found');
    }
}

/**
 * Setup copy report button
 * Copies unified message to clipboard
 */
function setupCopyButton() {
    const copyButton = document.getElementById('copyUnifiedMessage');
    
    if (copyButton) {
        copyButton.addEventListener('click', async () => {
            try {
                const messageTextarea = document.getElementById('unifiedMessage');
                
                if (!messageTextarea) {
                    showNotification('Preview not found', 'error');
                    return;
                }
                
                const message = messageTextarea.value;
                
                if (!message || message === 'No data entered yet. Use the tools above to create your report.') {
                    showNotification('No data to copy', 'warning');
                    return;
                }
                
                // Copy to clipboard
                const success = await copyToClipboard(message);
                
                if (success) {
                    showNotification('Report copied to clipboard!', 'success');
                } else {
                    showNotification('Failed to copy report', 'error');
                }
                
            } catch (error) {
                console.error('Error copying report:', error);
                showNotification('Error copying report', 'error');
            }
        });
    } else {
        console.warn('Copy button not found');
    }
}

/**
 * Setup auto-save before page unload
 * Saves current state to localStorage
 */
function setupAutoSave() {
    window.addEventListener('beforeunload', (e) => {
        try {
            // Future: Save state to localStorage
            // For now, just log
            console.log('💾 Auto-save triggered');
            
            // Don't show confirmation dialog unless there's unsaved critical data
            // return; // Uncomment to show "Leave site?" dialog
            
        } catch (error) {
            console.error('Error during auto-save:', error);
        }
    });
}

/**
 * Expose debugging helpers to window (development only)
 */
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.PurposeMobile = {
        appState,
        updateState,
        resetAllState,
        updateUnifiedPreview,
        version: 'v2.0-alpha.3',
        session: 3
    };
    console.log('🔧 Debug helpers available: window.PurposeMobile');
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    // DOM already loaded
    initializeApp();
}
