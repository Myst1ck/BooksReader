/**
 * Whether to enable AI-powered outline validation to filter out non-learning content.
 * When disabled, only rule-based content filtering (Layer 1) is applied.
 */
export const DEFAULT_ENABLE_AI_OUTLINE_VALIDATION = true;

/**
 * Maximum number of outline sections to send to the LLM for validation.
 * Prevents context overflow on very large documents.
 */
export const MAX_OUTLINE_SECTIONS = 150;
