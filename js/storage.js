/**
 * PurposeMobile Field Tools - Storage Wrapper
 * Safe localStorage operations with error handling
 * 
 * @version v2.0-alpha.2
 * @date 251213
 * @author Josh
 * 
 * [NEW - v2.0-alpha.2]
 * This file provides a safe wrapper around localStorage with:
 * - Automatic JSON serialization/deserialization
 * - Error handling for quota exceeded
 * - Storage size calculations
 * - Namespace support
 * - Export/import functionality
 * 
 * Dependencies: None (standalone)
 * 
 * Public API:
 * - get(key) - Get value
 * - set(key, value) - Set value
 * - remove(key) - Remove value
 * - clear() - Clear all
 * - exists(key) - Check if key exists
 * - keys() - Get all keys
 * - getJSON(key) - Get and parse JSON
 * - setJSON(key, value) - Stringify and set JSON
 * - getSize() - Get storage size in bytes
 * - getSizeFormatted() - Get storage size formatted
 * - isNearlyFull() - Check if nearly full
 * - removeByPrefix(prefix) - Remove all keys with prefix
 * - exportAll() - Export all data
 * - importAll(data) - Import all data
 */

const APP_PREFIX = 'purposemobile:';

/**
 * Get value from localStorage
 * 
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if not found
 * @returns {string|null} Stored value or default
 */
export function get(key, defaultValue = null) {
    try {
        const fullKey = APP_PREFIX + key;
        const value = localStorage.getItem(fullKey);
        return value !== null ? value : defaultValue;
    } catch (error) {
        console.error(`Error getting ${key}:`, error);
        return defaultValue;
    }
}

/**
 * Set value in localStorage
 * 
 * @param {string} key - Storage key
 * @param {*} value - Value to store
 * @returns {boolean} Success status
 */
export function set(key, value) {
    try {
        const fullKey = APP_PREFIX + key;
        localStorage.setItem(fullKey, value);
        return true;
    } catch (error) {
        if (error.name === 'QuotaExceededError') {
            console.error('localStorage quota exceeded!');
            // Could trigger cleanup or user warning
        } else {
            console.error(`Error setting ${key}:`, error);
        }
        return false;
    }
}

/**
 * Remove value from localStorage
 * 
 * @param {string} key - Storage key
 * @returns {boolean} Success status
 */
export function remove(key) {
    try {
        const fullKey = APP_PREFIX + key;
        localStorage.removeItem(fullKey);
        return true;
    } catch (error) {
        console.error(`Error removing ${key}:`, error);
        return false;
    }
}

/**
 * Clear all app data from localStorage
 * Only removes keys with app prefix
 * 
 * @returns {boolean} Success status
 */
export function clear() {
    try {
        const keysToRemove = [];
        
        // Find all app keys
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(APP_PREFIX)) {
                keysToRemove.push(key);
            }
        }
        
        // Remove them
        keysToRemove.forEach(key => localStorage.removeItem(key));
        
        console.log(`✅ Cleared ${keysToRemove.length} items`);
        return true;
    } catch (error) {
        console.error('Error clearing storage:', error);
        return false;
    }
}

/**
 * Check if key exists
 * 
 * @param {string} key - Storage key
 * @returns {boolean} True if exists
 */
export function exists(key) {
    const fullKey = APP_PREFIX + key;
    return localStorage.getItem(fullKey) !== null;
}

/**
 * Get all app keys
 * 
 * @returns {string[]} Array of keys (without prefix)
 */
export function keys() {
    try {
        const appKeys = [];
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(APP_PREFIX)) {
                // Remove prefix before returning
                appKeys.push(key.substring(APP_PREFIX.length));
            }
        }
        
        return appKeys;
    } catch (error) {
        console.error('Error getting keys:', error);
        return [];
    }
}

/**
 * Get and parse JSON value
 * 
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if not found or parse error
 * @returns {*} Parsed value or default
 */
export function getJSON(key, defaultValue = null) {
    try {
        const value = get(key);
        if (value === null) return defaultValue;
        
        return JSON.parse(value);
    } catch (error) {
        console.error(`Error parsing JSON for ${key}:`, error);
        return defaultValue;
    }
}

/**
 * Stringify and set JSON value
 * 
 * @param {string} key - Storage key
 * @param {*} value - Value to stringify and store
 * @returns {boolean} Success status
 */
export function setJSON(key, value) {
    try {
        const jsonString = JSON.stringify(value);
        return set(key, jsonString);
    } catch (error) {
        console.error(`Error stringifying JSON for ${key}:`, error);
        return false;
    }
}

/**
 * Get storage size in bytes
 * 
 * @returns {number} Size in bytes
 */
export function getSize() {
    try {
        let size = 0;
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(APP_PREFIX)) {
                const value = localStorage.getItem(key);
                size += key.length + (value ? value.length : 0);
            }
        }
        
        return size;
    } catch (error) {
        console.error('Error calculating storage size:', error);
        return 0;
    }
}

/**
 * Get storage size formatted
 * 
 * @returns {string} Formatted size (e.g., "2.5 KB")
 */
export function getSizeFormatted() {
    const bytes = getSize();
    
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Check if storage is nearly full
 * Estimates based on typical 5-10MB limit
 * 
 * @param {number} threshold - Threshold percentage (0-1, default 0.8)
 * @returns {boolean} True if nearly full
 */
export function isNearlyFull(threshold = 0.8) {
    try {
        const size = getSize();
        const estimatedLimit = 5 * 1024 * 1024; // 5MB estimate
        return (size / estimatedLimit) >= threshold;
    } catch (error) {
        console.error('Error checking storage fullness:', error);
        return false;
    }
}

/**
 * Remove all keys with specific prefix
 * 
 * @param {string} prefix - Prefix to match (after app prefix)
 * @returns {number} Number of items removed
 */
export function removeByPrefix(prefix) {
    try {
        const fullPrefix = APP_PREFIX + prefix;
        const keysToRemove = [];
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(fullPrefix)) {
                keysToRemove.push(key);
            }
        }
        
        keysToRemove.forEach(key => localStorage.removeItem(key));
        
        console.log(`✅ Removed ${keysToRemove.length} items with prefix "${prefix}"`);
        return keysToRemove.length;
    } catch (error) {
        console.error(`Error removing items with prefix ${prefix}:`, error);
        return 0;
    }
}

/**
 * Export all app data
 * 
 * @returns {Object} All app data
 */
export function exportAll() {
    try {
        const data = {};
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(APP_PREFIX)) {
                const shortKey = key.substring(APP_PREFIX.length);
                data[shortKey] = localStorage.getItem(key);
            }
        }
        
        console.log(`✅ Exported ${Object.keys(data).length} items`);
        return data;
    } catch (error) {
        console.error('Error exporting data:', error);
        return {};
    }
}

/**
 * Import all app data
 * Overwrites existing data
 * 
 * @param {Object} data - Data to import
 * @returns {boolean} Success status
 */
export function importAll(data) {
    try {
        if (!data || typeof data !== 'object') {
            console.error('Invalid data for import');
            return false;
        }
        
        // Clear existing data first
        clear();
        
        // Import new data
        Object.keys(data).forEach(key => {
            set(key, data[key]);
        });
        
        console.log(`✅ Imported ${Object.keys(data).length} items`);
        return true;
    } catch (error) {
        console.error('Error importing data:', error);
        return false;
    }
}

/**
 * Export all data as JSON string
 * 
 * @returns {string} JSON string
 */
export function exportAsJSON() {
    try {
        const data = exportAll();
        return JSON.stringify(data, null, 2);
    } catch (error) {
        console.error('Error exporting as JSON:', error);
        return null;
    }
}

/**
 * Import data from JSON string
 * 
 * @param {string} jsonString - JSON string
 * @returns {boolean} Success status
 */
export function importFromJSON(jsonString) {
    try {
        const data = JSON.parse(jsonString);
        return importAll(data);
    } catch (error) {
        console.error('Error importing from JSON:', error);
        return false;
    }
}

/**
 * Get storage statistics
 * 
 * @returns {Object} Storage statistics
 */
export function getStatistics() {
    try {
        const appKeys = keys();
        const size = getSize();
        const sizeFormatted = getSizeFormatted();
        const nearlyFull = isNearlyFull();
        
        return {
            itemCount: appKeys.length,
            size: size,
            sizeFormatted: sizeFormatted,
            nearlyFull: nearlyFull,
            keys: appKeys
        };
    } catch (error) {
        console.error('Error getting statistics:', error);
        return {
            itemCount: 0,
            size: 0,
            sizeFormatted: '0 Bytes',
            nearlyFull: false,
            keys: []
        };
    }
}

/**
 * Test localStorage availability
 * 
 * @returns {boolean} True if available
 */
export function isAvailable() {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (error) {
        console.warn('localStorage not available:', error);
        return false;
    }
}
