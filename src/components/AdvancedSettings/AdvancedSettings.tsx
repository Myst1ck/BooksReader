import {
  DEFAULT_ENABLE_AI_OUTLINE_VALIDATION,
  MAX_OUTLINE_SECTIONS,
} from "@/constants/filter";
import { DEFAULT_MAX_TOKENS_PER_SEGMENT } from "@/constants/segmenter";

import styles from "./AdvancedSettings.module.scss";

export function AdvancedSettings() {
  return (
    <div className={styles["advanced-settings"]}>
      <div className={styles["advanced-settings__field"]}>
        <label className={styles["advanced-settings__label"]}>
          AI outline validation
        </label>
        <p className={styles["advanced-settings__field-description"]}>
          Uses an LLM to validate and filter out non-learning sections (table of
          contents, index, etc.) from the document outline.
        </p>
        <p className={styles["advanced-settings__field-value"]}>
          Default:{" "}
          {DEFAULT_ENABLE_AI_OUTLINE_VALIDATION ? "Enabled" : "Disabled"}
        </p>
      </div>

      <div className={styles["advanced-settings__field"]}>
        <label className={styles["advanced-settings__label"]}>
          Max outline sections
        </label>
        <p className={styles["advanced-settings__field-description"]}>
          Maximum number of outline sections sent to the LLM for validation.
          Prevents context overflow on large documents.
        </p>
        <p className={styles["advanced-settings__field-value"]}>
          Default: {MAX_OUTLINE_SECTIONS}
        </p>
      </div>

      <div className={styles["advanced-settings__field"]}>
        <label className={styles["advanced-settings__label"]}>
          Max tokens per segment
        </label>
        <p className={styles["advanced-settings__field-description"]}>
          Maximum number of tokens before a segment is split during automatic
          segmentation.
        </p>
        <p className={styles["advanced-settings__field-value"]}>
          Default: {DEFAULT_MAX_TOKENS_PER_SEGMENT}
        </p>
      </div>
    </div>
  );
}
