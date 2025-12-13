/**
 * PurposeMobile Field Tools - Formatting Utilities
 * Consistent formatting for numbers, text, and display values
 * 
 * @version v2.0-alpha.2
 * @date 251212
 * @author Josh
 * 
 * [NEW - v2.0-alpha.2]
 * Description:
 * Centralized formatting functions ensuring consistent precision and display
 * CRITICAL: Maintains full precision internally, rounds only for display
 * 
 * Dependencies: None (standalone)
 * 
 * Public API:
 * - formatChainage(value) - Format chainage to 2 decimals
 * - formatHeight(value) - Format height/level to 3 decimals
 * - formatDeviation(value) - Format HIGH/LOW to 3 decimals
 * - formatGrade(value) - Format grade percentage to 3 decimals
 * - formatLaser(value) - Format laser percentage to 4 decimals
 * - formatRatio(part1, part2) - Format grade ratio (e.g., "1 in 90")
 * 
 * Changelog:
 * v2.0-alpha.2 (251212) - Initial formatting utilities
 */

/**
 * Format chainage to 2 decimal places
 * @param {number} value - Chainage in meters
 * @returns {string} Formatted chainage (e.g., "30.00")
 */
export function formatChainage(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0.00';
    }
    return Number(value).toFixed(2);
}

/**
 * Format height/level to 3 decimal places
 * @param {number} value - Height/level in meters
 * @returns {string} Formatted height (e.g., "179.528")
 */
export function formatHeight(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0.000';
    }
    return Number(value).toFixed(3);
}

/**
 * Format deviation (HIGH/LOW) to 3 decimal places
 * @param {number} value - Deviation in meters
 * @returns {string} Formatted deviation (e.g., "0.045")
 */
export function formatDeviation(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0.000';
    }
    return Math.abs(Number(value)).toFixed(3);
}

/**
 * Format grade percentage to 3 decimal places
 * @param {number} value - Grade as percentage
 * @returns {string} Formatted grade (e.g., "1.111")
 */
export function formatGrade(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0.000';
    }
    return Number(value).toFixed(3);
}

/**
 * Format laser percentage to 4 decimal places
 * @param {number} value - Laser as percentage
 * @returns {string} Formatted laser (e.g., "1.1111")
 */
export function formatLaser(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0.0000';
    }
    return Number(value).toFixed(4);
}

/**
 * Format grade ratio (e.g., "1 in 90")
 * @param {number} part1 - Numerator (typically 1)
 * @param {number} part2 - Denominator
 * @returns {string} Formatted ratio (e.g., "1 in 90")
 */
export function formatRatio(part1, part2) {
    if (part1 === null || part1 === undefined || isNaN(part1) ||
        part2 === null || part2 === undefined || isNaN(part2)) {
        return '1 in 0';
    }
    
    // Typically part1 = 1, but support other values
    const p1 = Number(part1);
    const p2 = Number(part2).toFixed(3);
    
    return `${p1} in ${p2}`;
}

/**
 * Format distance to 3 decimal places
 * @param {number} value - Distance in meters
 * @returns {string} Formatted distance (e.g., "25.000")
 */
export function formatDistance(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0.000';
    }
    return Number(value).toFixed(3);
}

/**
 * Format rise/fall per meter to mm with 3 decimal places
 * @param {number} value - Rise/fall per meter
 * @returns {string} Formatted value in mm (e.g., "11.111mm")
 */
export function formatRiseFallPerMeter(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0.000mm';
    }
    const mm = Number(value) * 1000;
    return `${mm.toFixed(3)}mm`;
}

/**
 * Determine HIGH/LOW/LEVEL status from difference
 * @param {number} difference - Measured - Design
 * @returns {string} "HIGH" | "LOW" | "LEVEL"
 */
export function getDeviationStatus(difference) {
    if (difference === null || difference === undefined || isNaN(difference)) {
        return 'LEVEL';
    }
    
    const diff = Number(difference);
    
    if (Math.abs(diff) < 0.001) {
        return 'LEVEL';
    }
    
    return diff > 0 ? 'HIGH' : 'LOW';
}

/**
 * Format status with sign for display
 * @param {number} difference - Deviation value
 * @returns {string} Status with value (e.g., "HIGH: 0.045")
 */
export function formatStatusLine(difference) {
    const status = getDeviationStatus(difference);
    const formatted = formatDeviation(difference);
    
    return `${status}: ${formatted}`;
}

/**
 * Format project header line
 * @param {string} projectName - Project name
 * @param {string} stage - Project stage
 * @returns {string} Formatted header (e.g., "Westgate Subdivision Stage 7.")
 */
export function formatProjectHeader(projectName, stage) {
    if (!projectName && !stage) {
        return '';
    }
    
    const name = projectName || 'Unnamed Project';
    const stageText = stage || '';
    
    return `${name} ${stageText}.`.trim();
}

/**
 * Format section ID line
 * @param {string} sectionId - Section identifier
 * @returns {string} Formatted section (e.g., "MH05 to MH06.")
 */
export function formatSectionLine(sectionId) {
    if (!sectionId) {
        return '';
    }
    
    return `${sectionId}.`;
}

/**
 * Pad number with leading zeros
 * @param {number} num - Number to pad
 * @param {number} width - Total width
 * @returns {string} Padded number (e.g., "001")
 */
export function padNumber(num, width = 2) {
    const str = String(num);
    return str.padStart(width, '0');
}

/**
 * Format timestamp for display
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date (e.g., "Dec 12, 2024 10:30 AM")
 */
export function formatTimestamp(date) {
    if (!date) {
        return '';
    }
    
    const d = date instanceof Date ? date : new Date(date);
    
    if (isNaN(d.getTime())) {
        return '';
    }
    
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    
    return d.toLocaleString('en-US', options);
}

/**
 * Format file size for display
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size (e.g., "1.5 KB")
 */
export function formatFileSize(bytes) {
    if (!bytes || bytes === 0) {
        return '0 B';
    }
    
    const units = ['B', 'KB', 'MB', 'GB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`;
}

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 50) {
    if (!text) {
        return '';
    }
    
    if (text.length <= maxLength) {
        return text;
    }
    
    return text.substring(0, maxLength - 3) + '...';
}

/**
 * Convert grade decimal to percentage
 * @param {number} decimal - Grade as decimal (e.g., 0.01111)
 * @returns {number} Grade as percentage (e.g., 1.111)
 */
export function decimalToPercent(decimal) {
    return Number(decimal) * 100;
}

/**
 * Convert grade percentage to decimal
 * @param {number} percent - Grade as percentage (e.g., 1.111)
 * @returns {number} Grade as decimal (e.g., 0.01111)
 */
export function percentToDecimal(percent) {
    return Number(percent) / 100;
}

/**
 * Calculate ratio denominator from percentage
 * @param {number} percent - Grade as percentage
 * @returns {number} Ratio denominator (e.g., 90 for 1.111%)
 */
export function percentToRatioDenominator(percent) {
    if (!percent || percent === 0) {
        return 0;
    }
    return 100 / Number(percent);
}

/**
 * Calculate percentage from ratio
 * @param {number} part1 - Numerator
 * @param {number} part2 - Denominator
 * @returns {number} Grade as percentage
 */
export function ratioToPercent(part1, part2) {
    if (!part2 || part2 === 0) {
        return 0;
    }
    return (Number(part1) / Number(part2)) * 100;
}
