/**
 * PurposeMobile Field Tools - Theme Management
 * Light/dark theme switching with persistence
 * 
 * @version v2.0-alpha.2
 * @date 251213
 * @author Josh
 * 
 * [NEW - v2.0-alpha.2]
 * This file handles all theme-related functionality including loading,
 * switching, and persisting user theme preferences.
 * 
 * Features:
 * - Light/dark theme support
 * - localStorage persistence
 * - System preference detection
 * - Smooth transitions
 * - ARIA label updates for accessibility
 * 
 * Dependencies: None (standalone)
 * 
 * Public API:
 * - loadTheme() - Load saved theme on startup
 * - toggleTheme() - Switch between light/dark
 * - setTheme(theme) - Set specific theme
 * - getCurrentTheme() - Get current theme
 * - syncWithSystemTheme() - Match system preference (optional)
 */

const THEME_KEY = 'purposemobile-theme';
const THEMES = {
    LIGHT: 'light',
    DARK: 'dark'
};

/**
 * Load theme from localStorage or system preference
 * Call this on app initialization
 * 
 * @param {boolean} respectSystemPreference - Use system theme if no saved preference
 * @returns {string} Loaded theme ('light' or 'dark')
 */
export function loadTheme(respectSystemPreference = true) {
    try {
        // Check localStorage first
        let theme = localStorage.getItem(THEME_KEY);
        
        // If no saved theme and system preference enabled
        if (!theme && respectSystemPreference) {
            theme = getSystemTheme();
        }
        
        // Default to light if nothing found
        if (!theme) {
            theme = THEMES.LIGHT;
        }
        
        // Apply theme
        applyTheme(theme);
        
        console.log(`✅ Theme loaded: ${theme}`);
        return theme;
        
    } catch (error) {
        console.error('Error loading theme:', error);
        applyTheme(THEMES.LIGHT);
        return THEMES.LIGHT;
    }
}

/**
 * Toggle between light and dark themes
 * 
 * @returns {string} New theme
 */
export function toggleTheme() {
    try {
        const currentTheme = getCurrentTheme();
        const newTheme = currentTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
        
        // Apply and save new theme
        applyTheme(newTheme);
        saveTheme(newTheme);
        
        console.log(`✅ Theme toggled to: ${newTheme}`);
        return newTheme;
        
    } catch (error) {
        console.error('Error toggling theme:', error);
        return getCurrentTheme();
    }
}

/**
 * Set specific theme
 * 
 * @param {string} theme - Theme to set ('light' or 'dark')
 * @returns {boolean} Success status
 */
export function setTheme(theme) {
    try {
        if (theme !== THEMES.LIGHT && theme !== THEMES.DARK) {
            console.warn(`Invalid theme: ${theme}`);
            return false;
        }
        
        applyTheme(theme);
        saveTheme(theme);
        
        console.log(`✅ Theme set to: ${theme}`);
        return true;
        
    } catch (error) {
        console.error('Error setting theme:', error);
        return false;
    }
}

/**
 * Get current theme
 * 
 * @returns {string} Current theme ('light' or 'dark')
 */
export function getCurrentTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    return currentTheme || THEMES.LIGHT;
}

/**
 * Sync with system theme preference
 * Useful for "match system" option
 * 
 * @returns {string} System theme
 */
export function syncWithSystemTheme() {
    try {
        const systemTheme = getSystemTheme();
        applyTheme(systemTheme);
        
        console.log(`✅ Synced with system theme: ${systemTheme}`);
        return systemTheme;
        
    } catch (error) {
        console.error('Error syncing with system theme:', error);
        return getCurrentTheme();
    }
}

/**
 * Apply theme to document
 * Updates DOM and theme toggle button
 * 
 * @param {string} theme - Theme to apply
 */
function applyTheme(theme) {
    const html = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    
    // Set theme attribute
    html.setAttribute('data-theme', theme);
    
    // Update theme toggle button if it exists
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        
        if (theme === THEMES.DARK) {
            // Dark mode active, show sun icon (to switch to light)
            if (icon) {
                icon.className = 'fas fa-sun';
            }
            themeToggle.setAttribute('aria-label', 'Switch to light mode');
            themeToggle.title = 'Switch to light mode';
        } else {
            // Light mode active, show moon icon (to switch to dark)
            if (icon) {
                icon.className = 'fas fa-moon';
            }
            themeToggle.setAttribute('aria-label', 'Switch to dark mode');
            themeToggle.title = 'Switch to dark mode';
        }
    }
}

/**
 * Save theme to localStorage
 * 
 * @param {string} theme - Theme to save
 */
function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
        console.error('Error saving theme:', error);
    }
}

/**
 * Get system theme preference
 * 
 * @returns {string} System theme ('light' or 'dark')
 */
function getSystemTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return THEMES.DARK;
    }
    return THEMES.LIGHT;
}

/**
 * Listen for system theme changes
 * Useful if you want to auto-update when system changes
 * 
 * @param {Function} callback - Function to call when system theme changes
 * @returns {Function} Function to stop listening
 */
export function watchSystemTheme(callback) {
    try {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        const listener = (e) => {
            const newTheme = e.matches ? THEMES.DARK : THEMES.LIGHT;
            callback(newTheme);
        };
        
        // Modern browsers
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', listener);
            return () => mediaQuery.removeEventListener('change', listener);
        }
        // Older browsers
        else if (mediaQuery.addListener) {
            mediaQuery.addListener(listener);
            return () => mediaQuery.removeListener(listener);
        }
        
        return () => {}; // No-op if not supported
        
    } catch (error) {
        console.error('Error watching system theme:', error);
        return () => {};
    }
}

/**
 * Clear saved theme preference
 * Useful for "reset to default" functionality
 * 
 * @returns {boolean} Success status
 */
export function clearThemePreference() {
    try {
        localStorage.removeItem(THEME_KEY);
        console.log('✅ Theme preference cleared');
        return true;
    } catch (error) {
        console.error('Error clearing theme preference:', error);
        return false;
    }
}

/**
 * Get theme from meta tag (if set)
 * Useful for server-side rendering or initial page load
 * 
 * @returns {string|null} Theme from meta tag or null
 */
function getThemeFromMeta() {
    const meta = document.querySelector('meta[name="theme"]');
    return meta ? meta.getAttribute('content') : null;
}
