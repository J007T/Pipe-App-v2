/**
 * PurposeMobile Field Tools - UI Utilities
 * UI helper functions for notifications, tabs, sections, and more
 * 
 * @version v2.0-alpha.2
 * @date 251213
 * @author Josh
 * 
 * [NEW - v2.0-alpha.2]
 * This file provides all UI utility functions used throughout the application.
 * Handles notifications, tab switching, element show/hide, clipboard operations, etc.
 * 
 * Key Features:
 * - Toast notifications with 4 types (success/error/warning/info)
 * - Tab navigation system
 * - Section/card toggle functionality
 * - Clipboard copy with fallback
 * - Element visibility utilities
 * - Form value helpers
 * 
 * Dependencies:
 * - state.js v2.0-alpha.2 (for state updates)
 * - message-generator.js v2.0-alpha.3 (for preview updates)
 * 
 * Public API:
 * - showNotification(message, type, duration)
 * - switchTab(tabId)
 * - toggleSection(sectionId)
 * - toggleCard(cardId)
 * - copyToClipboard(text)
 * - showElement(elementId)
 * - hideElement(elementId)
 * - toggleElement(elementId)
 * - enableElement(elementId)
 * - disableElement(elementId)
 * - getFormValue(elementId)
 * - setFormValue(elementId, value)
 * - clearForm(formId)
 * - scrollToElement(elementId)
 */

import { appState, updateState } from './state.js';
import { updateUnifiedPreview } from './message-generator.js';

/**
 * Notification System
 * Shows toast notifications with auto-dismiss
 * 
 * @param {string} message - Notification message
 * @param {string} type - Type: 'success', 'error', 'warning', 'info'
 * @param {number} duration - Duration in ms (default: 3000)
 */
export function showNotification(message, type = 'success', duration = 3000) {
    try {
        // Find or create notification container
        let container = document.getElementById('notificationContainer');
        
        if (!container) {
            container = document.createElement('div');
            container.id = 'notificationContainer';
            container.className = 'notification-container';
            document.body.appendChild(container);
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        // Icon based on type
        const iconClass = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        }[type] || 'fa-info-circle';
        
        notification.innerHTML = `
            <i class="fas ${iconClass}"></i>
            <span>${message}</span>
        `;
        
        // Add to container
        container.appendChild(notification);
        
        // Trigger animation
        setTimeout(() => notification.classList.add('show'), 10);
        
        // Auto-remove
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, duration);
        
    } catch (error) {
        console.error('Error showing notification:', error);
        // Fallback to alert
        alert(message);
    }
}

/**
 * Tab Navigation
 * Switches between tool tabs
 * 
 * @param {string} tabId - ID of tab to switch to
 */
export function switchTab(tabId) {
    try {
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Show selected tab
        const selectedTab = document.getElementById(tabId);
        if (selectedTab) {
            selectedTab.classList.add('active');
        }
        
        // Update tab buttons
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const selectedButton = document.querySelector(`[data-tab="${tabId}"]`);
        if (selectedButton) {
            selectedButton.classList.add('active');
        }
        
        // Update state
        updateState({
            ui: { activeTab: tabId }
        });
        
        // Update unified preview in case tool data changed
        updateUnifiedPreview();
        
    } catch (error) {
        console.error('Error switching tab:', error);
    }
}

/**
 * Section Toggle
 * Collapses/expands a section with animation
 * 
 * @param {string} sectionId - ID of section to toggle
 */
export function toggleSection(sectionId) {
    try {
        const section = document.getElementById(sectionId);
        if (!section) return;
        
        const content = section.querySelector('.section-content');
        if (!content) return;
        
        const isCollapsed = section.classList.contains('collapsed');
        
        if (isCollapsed) {
            // Expand
            section.classList.remove('collapsed');
            content.style.maxHeight = content.scrollHeight + 'px';
            
            // Remove maxHeight after animation
            setTimeout(() => {
                if (!section.classList.contains('collapsed')) {
                    content.style.maxHeight = 'none';
                }
            }, 300);
        } else {
            // Collapse
            content.style.maxHeight = content.scrollHeight + 'px';
            content.offsetHeight; // Force reflow
            content.style.maxHeight = '0';
            section.classList.add('collapsed');
        }
        
    } catch (error) {
        console.error('Error toggling section:', error);
    }
}

/**
 * Card Toggle
 * Collapses/expands a reading card
 * 
 * @param {string} cardId - ID of card to toggle
 */
export function toggleCard(cardId) {
    try {
        const card = document.getElementById(cardId);
        if (!card) return;
        
        card.classList.toggle('collapsed');
        
    } catch (error) {
        console.error('Error toggling card:', error);
    }
}

/**
 * Copy to Clipboard
 * Copies text with modern and fallback methods
 * 
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} Success status
 */
export async function copyToClipboard(text) {
    try {
        // Modern clipboard API (requires HTTPS)
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
        }
        
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);
            return successful;
        } catch (err) {
            document.body.removeChild(textArea);
            return false;
        }
        
    } catch (error) {
        console.error('Error copying to clipboard:', error);
        return false;
    }
}

/**
 * Element Visibility Utilities
 */

/**
 * Show element
 * @param {string} elementId - Element ID
 */
export function showElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.remove('hidden');
    }
}

/**
 * Hide element
 * @param {string} elementId - Element ID
 */
export function hideElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.add('hidden');
    }
}

/**
 * Toggle element visibility
 * @param {string} elementId - Element ID
 */
export function toggleElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.toggle('hidden');
    }
}

/**
 * Enable element
 * @param {string} elementId - Element ID
 */
export function enableElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.disabled = false;
        element.classList.remove('disabled');
    }
}

/**
 * Disable element
 * @param {string} elementId - Element ID
 */
export function disableElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.disabled = true;
        element.classList.add('disabled');
    }
}

/**
 * Form Value Utilities
 */

/**
 * Get form value
 * @param {string} elementId - Element ID
 * @returns {string|number|null} Element value
 */
export function getFormValue(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return null;
    
    if (element.type === 'checkbox') {
        return element.checked;
    } else if (element.type === 'radio') {
        const selected = document.querySelector(`input[name="${element.name}"]:checked`);
        return selected ? selected.value : null;
    } else if (element.type === 'number') {
        return element.value ? parseFloat(element.value) : null;
    } else {
        return element.value;
    }
}

/**
 * Set form value
 * @param {string} elementId - Element ID
 * @param {string|number|boolean} value - Value to set
 */
export function setFormValue(elementId, value) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    if (element.type === 'checkbox') {
        element.checked = Boolean(value);
    } else if (element.type === 'radio') {
        const radio = document.querySelector(`input[name="${element.name}"][value="${value}"]`);
        if (radio) radio.checked = true;
    } else {
        element.value = value;
    }
}

/**
 * Clear form
 * @param {string} formId - Form ID or container ID
 */
export function clearForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    // Clear all inputs
    form.querySelectorAll('input[type="text"], input[type="number"], input[type="email"], input[type="tel"], textarea').forEach(input => {
        input.value = '';
    });
    
    // Uncheck checkboxes
    form.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Reset radio buttons to first option
    const radioGroups = {};
    form.querySelectorAll('input[type="radio"]').forEach(radio => {
        if (!radioGroups[radio.name]) {
            radioGroups[radio.name] = true;
            radio.checked = true;
        } else {
            radio.checked = false;
        }
    });
    
    // Reset selects to first option
    form.querySelectorAll('select').forEach(select => {
        select.selectedIndex = 0;
    });
}

/**
 * Scroll to element
 * @param {string} elementId - Element ID
 * @param {object} options - Scroll options
 */
export function scrollToElement(elementId, options = {}) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const defaultOptions = {
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest'
    };
    
    element.scrollIntoView({ ...defaultOptions, ...options });
}

/**
 * Focus element
 * @param {string} elementId - Element ID
 */
export function focusElement(elementId) {
    const element = document.getElementById(elementId);
    if (element && element.focus) {
        element.focus();
    }
}

/**
 * Update element text
 * @param {string} elementId - Element ID
 * @param {string} text - Text to set
 */
export function updateText(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = text;
    }
}

/**
 * Update element HTML
 * @param {string} elementId - Element ID
 * @param {string} html - HTML to set
 */
export function updateHTML(elementId, html) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = html;
    }
}

/**
 * Add class to element
 * @param {string} elementId - Element ID
 * @param {string} className - Class name to add
 */
export function addClass(elementId, className) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.add(className);
    }
}

/**
 * Remove class from element
 * @param {string} elementId - Element ID
 * @param {string} className - Class name to remove
 */
export function removeClass(elementId, className) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.remove(className);
    }
}

/**
 * Toggle class on element
 * @param {string} elementId - Element ID
 * @param {string} className - Class name to toggle
 */
export function toggleClass(elementId, className) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.toggle(className);
    }
}

/**
 * Get tab display name
 * Helper for tab navigation
 * 
 * @param {string} tabId - Tab ID
 * @returns {string} Display name
 */
function getTabDisplayName(tabId) {
    const names = {
        pipelevelcheck: 'Pipe Level Check',
        laserconverter: 'Laser Converter',
        regrade: 'Regrade Tool',
        gradecheck: 'Grade Check',
        chainageil: 'Chainage IL',
        generalnotes: 'General Notes',
        unifiedpreview: 'Unified Preview'
    };
    return names[tabId] || tabId;
}

/**
 * Loading state utilities
 */

/**
 * Show loading indicator
 * @param {string} elementId - Element ID
 * @param {string} message - Loading message
 */
export function showLoading(elementId, message = 'Loading...') {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.add('loading');
        element.setAttribute('aria-busy', 'true');
        
        if (message) {
            const loadingMsg = element.querySelector('.loading-message') || document.createElement('span');
            loadingMsg.className = 'loading-message';
            loadingMsg.textContent = message;
            if (!element.querySelector('.loading-message')) {
                element.appendChild(loadingMsg);
            }
        }
    }
}

/**
 * Hide loading indicator
 * @param {string} elementId - Element ID
 */
export function hideLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.remove('loading');
        element.removeAttribute('aria-busy');
        
        const loadingMsg = element.querySelector('.loading-message');
        if (loadingMsg) {
            loadingMsg.remove();
        }
    }
}

/**
 * Debounce function
 * Delays function execution until after delay period
 * 
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in ms
 * @returns {Function} Debounced function
 */
export function debounce(func, delay = 300) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}

/**
 * Throttle function
 * Limits function execution to once per delay period
 * 
 * @param {Function} func - Function to throttle
 * @param {number} delay - Delay in ms
 * @returns {Function} Throttled function
 */
export function throttle(func, delay = 300) {
    let lastCall = 0;
    return function(...args) {
        const now = Date.now();
        if (now - lastCall >= delay) {
            lastCall = now;
            return func.apply(this, args);
        }
    };
}
