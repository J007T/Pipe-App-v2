/**
 * PurposeMobile Field Tools - Message Generator
 * Generates unified, standardized field reports from all tools
 * 
 * @version v2.0-alpha.3
 * @date 251213
 * @author Josh
 * 
 * CRITICAL: This follows the PurposeMobile Text Message Format Standard
 * DO NOT modify format without explicit user approval
 * See MESSAGE_FORMAT.md for complete specification
 * 
 * Dependencies:
 * - state.js v2.0-alpha.2 (appState)
 * - formatting.js v2.0-alpha.2 (formatRatio helper)
 * 
 * Public API:
 * - updateUnifiedPreview() - Main message generation function
 * - generatePipeLevelCheckSection() - Pipe level check messages
 * - generateLaserSection() - Laser conversion messages
 * - generateRegradeSection() - Regrade calculation messages
 * - generateGradeCheckSection() - Grade verification messages
 * - generateChainageILSection() - Chainage IL messages
 * - generateGeneralNotesSection() - General notes messages
 * 
 * State Structure (v2.0):
 * - appState.project.name - Project name
 * - appState.project.stage - Project stage
 * - appState.tools.pipeLevelCheck.readings - Pipe readings
 * - appState.tools.laserConverter.conversions - Laser conversions
 * - appState.tools.regrade.calculations - Regrade calculations
 * - appState.tools.gradeCheck.verifications - Grade verifications
 * - appState.tools.chainageIL.calculations - Chainage calculations
 * - appState.tools.generalNotes.notes - General notes
 */

import { appState } from './state.js';
import { formatRatio } from './utils/formatting.js';

/**
 * Generate complete unified message from all tools
 * 
 * Format follows strict standard with:
 * - Project header with period
 * - Section IDs with periods
 * - ALL CAPS labels with colons
 * - Correct decimal precision
 * - Signed HIGH/LOW values
 * - ONE blank line between sections
 * 
 * @returns {void} Updates preview textarea directly
 */
export function updateUnifiedPreview() {
    try {
        // Get project information from state (v2.0 structure)
        const projectName = appState.project?.name || '';
        const projectStage = appState.project?.stage || '';
        
        let message = '';
        
        // Project Header (if both name and stage present)
        if (projectName && projectStage) {
            message += `${projectName} ${projectStage}.\n\n`;
        }
        
        // Generate all tool sections in order
        // IMPORTANT: Order matters for field report clarity
        message += generatePipeLevelCheckSection();
        message += generateLaserSection();
        message += generateRegradeSection();
        message += generateGradeCheckSection();
        message += generateChainageILSection();
        message += generateGeneralNotesSection();
        
        // Update preview textarea
        const previewTextarea = document.getElementById('unifiedMessage');
        if (previewTextarea) {
            previewTextarea.value = message || 
                'No data entered yet. Use the tools above to create your report.';
        }
        
    } catch (error) {
        console.error('Error generating unified message:', error);
        const previewTextarea = document.getElementById('unifiedMessage');
        if (previewTextarea) {
            previewTextarea.value = 'Error generating report. Please check console for details.';
        }
    }
}

/**
 * Generate Pipe Level Check section
 * 
 * Format:
 * ```
 * PIPE LEVEL CHECKS
 * 
 * [Section ID].
 * 
 * CH: XX.XX
 * DES: XXX.XXX
 * AS CON: XXX.XXX
 * HIGH: +X.XXX  (or LOW: -X.XXX)
 * 
 * - [Optional notes].
 * ```
 * 
 * @returns {string} Formatted pipe level check section or empty string
 */
function generatePipeLevelCheckSection() {
    try {
        // Get readings from v2.0 state structure
        const readings = appState.tools?.pipeLevelCheck?.readings || [];
        
        // Filter for calculated readings only
        const calculatedReadings = readings.filter(r => r.calculated === true);
        
        if (calculatedReadings.length === 0) {
            return '';
        }
        
        let section = 'PIPE LEVEL CHECKS\n\n';
        
        calculatedReadings.forEach((reading, index) => {
            // Section ID (if present)
            if (reading.sectionId) {
                section += `${reading.sectionId}.\n\n`;
            }
            
            // Parse values with full precision
            const distance = parseFloat(reading.distance) || 0;
            const measuredHeight = parseFloat(reading.measuredHeight) || 0;
            const designHeight = parseFloat(reading.results?.designHeight) || 0;
            const difference = parseFloat(reading.results?.difference) || 0;
            const status = (reading.results?.status || 'LEVEL').split(' ')[0].toUpperCase();
            
            // Calculate total chainage (measured distance + extra distances)
            // CRITICAL: Extra distances are for DISPLAY ONLY, not calculations
            const extraTotal = reading.extraDistances ? 
                reading.extraDistances.reduce((sum, ed) => sum + (ed.distance || 0), 0) : 0;
            const totalChainage = distance + extraTotal;
            
            // Format measurements with correct precision
            section += `CH: ${totalChainage.toFixed(2)}\n`;  // 2 decimals
            section += `DES: ${designHeight.toFixed(3)}\n`;   // 3 decimals
            section += `AS CON: ${measuredHeight.toFixed(3)}\n`;  // 3 decimals
            
            // Status with sign: HIGH is +, LOW is -, LEVEL is no sign
            if (status === 'HIGH') {
                section += `${status}: +${Math.abs(difference).toFixed(3)}\n`;
            } else if (status === 'LOW') {
                section += `${status}: -${Math.abs(difference).toFixed(3)}\n`;
            } else {
                section += `${status}: ${difference.toFixed(3)}\n`;
            }
            
            // ONE blank line after reading
            section += '\n';
            
            // Optional notes (if present)
            if (reading.notes && reading.notes.trim()) {
                section += `- ${reading.notes.trim()}.\n\n`;
            }
            
            // ONE blank line between readings (except after last)
            if (index < calculatedReadings.length - 1) {
                section += '\n';
            }
        });
        
        // ONE blank line after section
        section += '\n';
        return section;
        
    } catch (error) {
        console.error('Error generating pipe level check section:', error);
        return '';
    }
}

/**
 * Generate Laser Conversions section
 * 
 * Format:
 * ```
 * LASER GRADE CONVERSIONS
 * 
 * [Section ID].
 * 
 * GRADE: 1 in XX
 * LASER: X.XXXX%
 * ```
 * 
 * @returns {string} Formatted laser section or empty string
 */
function generateLaserSection() {
    try {
        // Get conversions from v2.0 state structure
        const conversions = appState.tools?.laserConverter?.conversions || [];
        
        // Filter for conversions with data
        const validConversions = conversions.filter(c => 
            c.gradeRatio || c.laserPercent
        );
        
        if (validConversions.length === 0) {
            return '';
        }
        
        let section = 'LASER GRADE CONVERSIONS\n\n';
        
        validConversions.forEach((conversion, index) => {
            // Section ID (if present)
            if (conversion.sectionId) {
                section += `${conversion.sectionId}.\n\n`;
            }
            
            // Calculate ratio and percent (bidirectional conversion)
            const ratio = conversion.gradeRatio || (100 / conversion.laserPercent);
            const percent = conversion.laserPercent || (100 / conversion.gradeRatio);
            
            // Format ratio display (e.g., "90.000" or "90")
            const ratioDisplay = formatRatio(ratio);
            
            // Format with correct precision
            section += `GRADE: 1 in ${ratioDisplay}\n`;
            section += `LASER: ${percent.toFixed(4)}%\n`;  // 4 decimals for laser
            
            // ONE blank line after conversion
            section += '\n';
            
            // Optional notes (if present)
            if (conversion.notes && conversion.notes.trim()) {
                section += `- ${conversion.notes.trim()}.\n\n`;
            }
            
            // ONE blank line between conversions (except after last)
            if (index < validConversions.length - 1) {
                section += '\n';
            }
        });
        
        // ONE blank line after section
        section += '\n';
        return section;
        
    } catch (error) {
        console.error('Error generating laser section:', error);
        return '';
    }
}

/**
 * Generate Regrade Calculations section
 * 
 * Format:
 * ```
 * REGRADE CALCULATIONS
 * 
 * [Section ID].
 * 
 * REGRADE
 * 
 * FROM: X.XXX% (1 in XX)
 * TO: X.XXX% (1 in XX)
 * 
 * AS CON IL: XXX.XXX
 * TARGET IL: XXX.XXX
 * DISTANCE: XX.XXX
 * ```
 * 
 * @returns {string} Formatted regrade section or empty string
 */
function generateRegradeSection() {
    try {
        // Get calculations from v2.0 state structure
        const calculations = appState.tools?.regrade?.calculations || [];
        
        // Filter for calculated regrades
        const calculatedRegrades = calculations.filter(c => 
            c.calculated === true && c.results
        );
        
        if (calculatedRegrades.length === 0) {
            return '';
        }
        
        let section = 'REGRADE CALCULATIONS\n\n';
        
        calculatedRegrades.forEach((calc, index) => {
            // Section ID (if present)
            if (calc.sectionId) {
                section += `${calc.sectionId}.\n\n`;
            }
            
            section += 'REGRADE\n\n';
            
            // Current grade (FROM)
            const currentGradeValue = parseFloat(calc.currentGrade) || 0;
            const currentGradePercent = calc.gradeMode === 'percent' ? 
                currentGradeValue : 
                (100 / currentGradeValue);
            const currentGradeRatio = calc.gradeMode === 'percent' ? 
                (100 / currentGradeValue) : 
                currentGradeValue;
            
            // New grade (TO)
            const newGradePercent = parseFloat(calc.results.newGradePercent) || 0;
            const newGradeRatio = parseFloat(calc.results.newGradeRatio) || 0;
            
            section += `FROM: ${currentGradePercent.toFixed(3)}% (1 in ${formatRatio(currentGradeRatio)})\n`;
            section += `TO: ${newGradePercent.toFixed(3)}% (1 in ${formatRatio(newGradeRatio)})\n\n`;
            
            // Heights and distance
            const currentHeight = parseFloat(calc.asConstructedIL) || 0;
            const targetHeight = parseFloat(calc.targetIL) || 0;
            const distance = parseFloat(calc.distance) || 0;
            
            section += `AS CON IL: ${currentHeight.toFixed(3)}\n`;
            section += `TARGET IL: ${targetHeight.toFixed(3)}\n`;
            section += `DISTANCE: ${distance.toFixed(3)}\n\n`;
            
            // Optional notes (if present)
            if (calc.notes && calc.notes.trim()) {
                const noteLines = calc.notes.split('\n').filter(line => line.trim());
                noteLines.forEach(line => {
                    section += `- ${line.trim()}.\n`;
                });
                section += '\n';
            }
            
            // ONE blank line between calculations (except after last)
            if (index < calculatedRegrades.length - 1) {
                section += '\n';
            }
        });
        
        // ONE blank line after section
        section += '\n';
        return section;
        
    } catch (error) {
        console.error('Error generating regrade section:', error);
        return '';
    }
}

/**
 * Generate Grade Check section
 * 
 * Format:
 * ```
 * GRADE VERIFICATIONS
 * 
 * [Section ID].
 * 
 * DISTANCE: XX.XX
 * 
 * DES GRADE: X.XXX%
 * DES RISE/FALL: X.XXX
 * DES RISE/FALL PER METER: XX.XXXmm
 * 
 * AS CON GRADE: X.XXX%
 * AS CON RISE/FALL: X.XXX
 * AS CON RISE/FALL PER METER: XX.XXXmm
 * 
 * PERCENTAGE DIFFERENCE: X.XXX%
 * RISE/FALL DIFFERENCE: X.XXX
 * ```
 * 
 * @returns {string} Formatted grade check section or empty string
 */
function generateGradeCheckSection() {
    try {
        // Get verifications from v2.0 state structure
        const verifications = appState.tools?.gradeCheck?.verifications || [];
        
        // Filter for verifications with results
        const validVerifications = verifications.filter(v => 
            v.results && v.results.percentageDifference !== null
        );
        
        if (validVerifications.length === 0) {
            return '';
        }
        
        let section = 'GRADE VERIFICATIONS\n\n';
        
        validVerifications.forEach((verification, index) => {
            // Section ID (if present)
            if (verification.sectionId) {
                section += `${verification.sectionId}.\n\n`;
            }
            
            // Distance
            const length = parseFloat(verification.length) || 0;
            section += `DISTANCE: ${length.toFixed(2)}\n\n`;
            
            // Design values
            const designGradePercent = parseFloat(verification.results.designGradePercent) || 0;
            const designRise = parseFloat(verification.results.designRise) || 0;
            const designRisePerMeter = parseFloat(verification.results.designRisePerMeter) || 0;
            
            section += `DES GRADE: ${designGradePercent.toFixed(3)}%\n`;
            section += `DES RISE/FALL: ${designRise.toFixed(3)}\n`;
            section += `DES RISE/FALL PER METER: ${designRisePerMeter.toFixed(3)}mm\n\n`;
            
            // As-constructed values
            const actualGrade = parseFloat(verification.results.actualGrade) || 0;
            const actualRise = parseFloat(verification.results.actualRise) || 0;
            const actualRisePerMeter = parseFloat(verification.results.actualRisePerMeter) || 0;
            
            section += `AS CON GRADE: ${actualGrade.toFixed(3)}%\n`;
            section += `AS CON RISE/FALL: ${actualRise.toFixed(3)}\n`;
            section += `AS CON RISE/FALL PER METER: ${actualRisePerMeter.toFixed(3)}mm\n\n`;
            
            // Differences
            const percentageDifference = parseFloat(verification.results.percentageDifference) || 0;
            const riseFallDifference = parseFloat(verification.results.riseFallDifference) || 0;
            
            section += `PERCENTAGE DIFFERENCE: ${percentageDifference.toFixed(3)}%\n`;
            section += `RISE/FALL DIFFERENCE: ${riseFallDifference.toFixed(3)}\n\n`;
            
            // Optional notes (if present)
            if (verification.notes && verification.notes.trim()) {
                const noteLines = verification.notes.split('\n').filter(line => line.trim());
                noteLines.forEach(line => {
                    section += `- ${line.trim()}.\n`;
                });
                section += '\n';
            }
            
            // ONE blank line between verifications (except after last)
            if (index < validVerifications.length - 1) {
                section += '\n';
            }
        });
        
        // ONE blank line after section
        section += '\n';
        return section;
        
    } catch (error) {
        console.error('Error generating grade check section:', error);
        return '';
    }
}

/**
 * Generate Chainage IL section
 * 
 * Format:
 * ```
 * IL AT CHAINAGE
 * 
 * [Section ID].
 * 
 * START IL: XXX.XXX
 * CHAINAGE: XX.XX
 * GRADE: X.XXX%
 * IL AT CHAINAGE: XXX.XXX
 * ```
 * 
 * @returns {string} Formatted chainage IL section or empty string
 */
function generateChainageILSection() {
    try {
        // Get calculations from v2.0 state structure
        const calculations = appState.tools?.chainageIL?.calculations || [];
        
        // Filter for calculated ILs
        const calculatedILs = calculations.filter(c => 
            c.calculated === true && c.results
        );
        
        if (calculatedILs.length === 0) {
            return '';
        }
        
        let section = 'IL AT CHAINAGE\n\n';
        
        calculatedILs.forEach((calc, index) => {
            // Section ID (if present)
            if (calc.sectionId) {
                section += `${calc.sectionId}.\n\n`;
            }
            
            // Parse values
            const startIL = parseFloat(calc.startIL) || 0;
            const chainage = parseFloat(calc.chainage) || 0;
            const gradePercent = parseFloat(calc.results.gradePercent) || 0;
            const ilAtChainage = parseFloat(calc.results.ilAtChainage) || 0;
            
            // Format with correct precision
            section += `START IL: ${startIL.toFixed(3)}\n`;
            section += `CHAINAGE: ${chainage.toFixed(2)}\n`;
            section += `GRADE: ${gradePercent.toFixed(3)}%\n`;
            section += `IL AT CHAINAGE: ${ilAtChainage.toFixed(3)}\n\n`;
            
            // Optional notes (if present)
            if (calc.notes && calc.notes.trim()) {
                section += `- ${calc.notes.trim()}.\n\n`;
            }
            
            // ONE blank line between calculations (except after last)
            if (index < calculatedILs.length - 1) {
                section += '\n';
            }
        });
        
        // ONE blank line after section
        section += '\n';
        return section;
        
    } catch (error) {
        console.error('Error generating chainage IL section:', error);
        return '';
    }
}

/**
 * Generate General Notes section
 * 
 * Format:
 * ```
 * GENERAL NOTES
 * 
 * [Note text line 1].
 * [Note text line 2].
 * ```
 * 
 * @returns {string} Formatted general notes section or empty string
 */
function generateGeneralNotesSection() {
    try {
        // Get notes from v2.0 state structure
        const notes = appState.tools?.generalNotes?.notes || [];
        
        // Filter for notes with content
        const validNotes = notes.filter(n => 
            n.content && n.content.trim() !== ''
        );
        
        if (validNotes.length === 0) {
            return '';
        }
        
        let section = 'GENERAL NOTES\n\n';
        
        validNotes.forEach((note, index) => {
            const content = note.content.trim();
            if (content) {
                // Each note on its own line, ending with period
                section += `${content}`;
                if (!content.endsWith('.')) {
                    section += '.';
                }
                
                // ONE blank line between notes (except after last)
                if (index < validNotes.length - 1) {
                    section += '\n\n';
                }
            }
        });
        
        return section;
        
    } catch (error) {
        console.error('Error generating general notes section:', error);
        return '';
    }
}
