/**
 * PurposeMobile Field Tools - Validation Utilities
 * Centralized validation functions for all user inputs
 * 
 * @version v2.0-alpha.2
 * @date 251212
 * @author Josh
 * 
 * [NEW - v2.0-alpha.2]
 * Description:
 * Reusable validation functions with consistent error messaging
 * Returns { valid: boolean, value: any, error: string }
 * 
 * Dependencies: None (standalone)
 * 
 * Public API:
 * - validateNumber(value, min, max, decimals)
 * - validateRequired(value)
 * - validatePositiveNumber(value)
 * - validateGrade(value)
 * - validateDistance(value)
 * - validateHeight(value)
 * 
 * Changelog:
 * v2.0-alpha.2 (251212) - Initial validation utilities
 */

/**
 * Validation result structure
 * @typedef {Object} ValidationResult
 * @property {boolean} valid - Whether validation passed
 * @property {*} value - Parsed/validated value
 * @property {string} [error] - Error message if validation failed
 */

/**
 * Validate a number with optional range and decimal constraints
 * @param {*} value - Value to validate
 * @param {number} [min=-Infinity] - Minimum allowed value
 * @param {number} [max=Infinity] - Maximum allowed value
 * @param {number} [decimals=null] - Maximum decimal places (null = no limit)
 * @returns {ValidationResult}
 */
export function validateNumber(value, min = -Infinity, max = Infinity, decimals = null) {
    // Check if empty
    if (value === null || value === undefined || value === '') {
        return { valid: false, error: 'Value is required' };
    }
    
    // Parse to number
    const num = parseFloat(value);
    
    // Check if valid number
    if (isNaN(num)) {
        return { valid: false, error: 'Must be a valid number' };
    }
    
    // Check range
    if (num < min) {
        return { valid: false, error: `Must be at least ${min}` };
    }
    if (num > max) {
        return { valid: false, error: `Must be at most ${max}` };
    }
    
    // Check decimals if specified
    if (decimals !== null) {
        const decimalPart = value.toString().split('.')[1];
        if (decimalPart && decimalPart.length > decimals) {
            return { valid: false, error: `Maximum ${decimals} decimal places` };
        }
    }
    
    return { valid: true, value: num };
}

/**
 * Validate required field (not empty)
 * @param {*} value - Value to validate
 * @returns {ValidationResult}
 */
export function validateRequired(value) {
    if (value === null || value === undefined || value === '') {
        return { valid: false, error: 'This field is required' };
    }
    
    // Trim strings
    const trimmed = typeof value === 'string' ? value.trim() : value;
    
    if (trimmed === '') {
        return { valid: false, error: 'This field is required' };
    }
    
    return { valid: true, value: trimmed };
}

/**
 * Validate positive number (> 0)
 * @param {*} value - Value to validate
 * @returns {ValidationResult}
 */
export function validatePositiveNumber(value) {
    const result = validateNumber(value, 0.001, Infinity);
    
    if (!result.valid) {
        return result;
    }
    
    if (result.value <= 0) {
        return { valid: false, error: 'Must be greater than 0' };
    }
    
    return result;
}

/**
 * Validate grade percentage (typically 0.001 to 100)
 * @param {*} value - Grade percentage to validate
 * @returns {ValidationResult}
 */
export function validateGrade(value) {
    const result = validateNumber(value, 0.001, 100, 3);
    
    if (!result.valid) {
        return result;
    }
    
    return { valid: true, value: result.value };
}

/**
 * Validate distance measurement (must be positive, max 3 decimals)
 * @param {*} value - Distance in meters
 * @returns {ValidationResult}
 */
export function validateDistance(value) {
    const result = validateNumber(value, 0.01, 10000, 2);
    
    if (!result.valid) {
        return result;
    }
    
    return { valid: true, value: result.value };
}

/**
 * Validate height/level measurement (max 3 decimals)
 * @param {*} value - Height/level in meters
 * @returns {ValidationResult}
 */
export function validateHeight(value) {
    const result = validateNumber(value, -1000, 10000, 3);
    
    if (!result.valid) {
        return result;
    }
    
    return { valid: true, value: result.value };
}

/**
 * Validate ratio denominator (must be positive integer >= 1)
 * @param {*} value - Ratio denominator
 * @returns {ValidationResult}
 */
export function validateRatioDenominator(value) {
    const result = validateNumber(value, 1, 10000);
    
    if (!result.valid) {
        return result;
    }
    
    // Check if integer
    if (!Number.isInteger(result.value)) {
        return { valid: false, error: 'Must be a whole number' };
    }
    
    return { valid: true, value: result.value };
}

/**
 * Validate laser percentage (0.0001 to 100, 4 decimals)
 * @param {*} value - Laser percentage
 * @returns {ValidationResult}
 */
export function validateLaserPercent(value) {
    const result = validateNumber(value, 0.0001, 100, 4);
    
    if (!result.valid) {
        return result;
    }
    
    return { valid: true, value: result.value };
}

/**
 * Validate section ID (not empty, reasonable length)
 * @param {*} value - Section ID
 * @returns {ValidationResult}
 */
export function validateSectionId(value) {
    const requiredResult = validateRequired(value);
    
    if (!requiredResult.valid) {
        return requiredResult;
    }
    
    const str = String(value).trim();
    
    if (str.length > 100) {
        return { valid: false, error: 'Section ID too long (max 100 characters)' };
    }
    
    return { valid: true, value: str };
}

/**
 * Validate multiple fields at once
 * @param {Object} fields - Object with field names as keys and validation configs
 * @returns {Object} { valid: boolean, errors: {}, values: {} }
 * 
 * @example
 * const result = validateFields({
 *   distance: { value: '25', validator: validateDistance },
 *   grade: { value: '1.111', validator: validateGrade }
 * });
 */
export function validateFields(fields) {
    const errors = {};
    const values = {};
    let allValid = true;
    
    Object.entries(fields).forEach(([fieldName, config]) => {
        const { value, validator } = config;
        const result = validator(value);
        
        if (!result.valid) {
            errors[fieldName] = result.error;
            allValid = false;
        } else {
            values[fieldName] = result.value;
        }
    });
    
    return {
        valid: allValid,
        errors,
        values
    };
}

/**
 * Display validation error on form field
 * @param {HTMLElement} input - Input element
 * @param {string} errorMessage - Error message to display
 */
export function showValidationError(input, errorMessage) {
    if (!input) return;
    
    // Add error class
    input.classList.add('error');
    
    // Find or create error message element
    let errorEl = input.parentElement.querySelector('.error-message');
    
    if (!errorEl) {
        errorEl = document.createElement('div');
        errorEl.className = 'error-message';
        input.parentElement.appendChild(errorEl);
    }
    
    errorEl.textContent = errorMessage;
    errorEl.style.display = 'block';
}

/**
 * Clear validation error from form field
 * @param {HTMLElement} input - Input element
 */
export function clearValidationError(input) {
    if (!input) return;
    
    // Remove error class
    input.classList.remove('error');
    
    // Hide error message
    const errorEl = input.parentElement.querySelector('.error-message');
    if (errorEl) {
        errorEl.style.display = 'none';
    }
}

/**
 * Validate and show errors for form
 * @param {HTMLFormElement} form - Form element
 * @param {Object} validations - Validation config for each field
 * @returns {Object} { valid: boolean, values: {} }
 * 
 * @example
 * const result = validateForm(form, {
 *   distance: { validator: validateDistance },
 *   grade: { validator: validateGrade }
 * });
 */
export function validateForm(form, validations) {
    if (!form) {
        return { valid: false, values: {} };
    }
    
    let allValid = true;
    const values = {};
    
    Object.entries(validations).forEach(([fieldName, config]) => {
        const input = form.querySelector(`[name="${fieldName}"]`);
        if (!input) return;
        
        const result = config.validator(input.value);
        
        if (!result.valid) {
            showValidationError(input, result.error);
            allValid = false;
        } else {
            clearValidationError(input);
            values[fieldName] = result.value;
        }
    });
    
    return {
        valid: allValid,
        values
    };
}
