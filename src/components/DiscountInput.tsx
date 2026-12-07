import type { AmountMode } from "../utils/calculations";

interface DiscountInputProps {
    enabled: boolean;
    mode: AmountMode;
    value: string;

    onEnabledChange: (enabled: boolean) => void;
    onModeChange: (mode: AmountMode) => void;
    onValueChange: (value: string) => void;
}

export default function DiscountInput({
    enabled,
    mode,
    value,
    onEnabledChange,
    onModeChange,
    onValueChange
}: DiscountInputProps) {
    return (
        <section className="adjustment-section">
            <label className="adjustment-checkbox">
                <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(event) =>
                        onEnabledChange(event.target.checked)
                    }
                />

                <span>
                    <strong>Discount</strong>{" "}
                    <span className="adjustment-hint">
                        (if not already applied)
                    </span>
                </span>
            </label>

            {enabled && (
                <div className="adjustment-controls">
                    <input
                        type="number"
                        className="adjustment-value"
                        inputMode="decimal"
                        min="0"
                        max={mode === "percent" ? 100 : undefined}
                        step="0.01"
                        value={value}
                        placeholder="0.00"
                        aria-label={
                            mode === "percent"
                                ? "Discount percentage"
                                : "Discount dollar amount"
                        }
                        onChange={(event) =>
                            onValueChange(event.target.value)
                        }
                    />

                    <div
                        className="amount-mode-buttons"
                        role="group"
                        aria-label="Discount entry type"
                    >
                        <button
                            type="button"
                            className={`amount-mode-button ${mode === "percent" ? "selected" : ""
                                }`}
                            aria-pressed={mode === "percent"}
                            onClick={() => onModeChange("percent")}
                        >
                            %
                        </button>

                        <button
                            type="button"
                            className={`amount-mode-button ${mode === "dollar" ? "selected" : ""
                                }`}
                            aria-pressed={mode === "dollar"}
                            onClick={() => onModeChange("dollar")}
                        >
                            $
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}