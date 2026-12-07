import type { AmountMode } from "../utils/calculations";

interface SalesTaxInputProps {
    enabled: boolean;
    mode: AmountMode;
    value: string;

    onEnabledChange: (enabled: boolean) => void;
    onModeChange: (mode: AmountMode) => void;
    onValueChange: (value: string) => void;
}

export default function SalesTaxInput({
    enabled,
    mode,
    value,
    onEnabledChange,
    onModeChange,
    onValueChange
}: SalesTaxInputProps) {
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
                    <strong>Sales Tax</strong>{" "}
                    <span className="adjustment-hint">
                        (if Bill Amount includes tax)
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
                        step="0.01"
                        value={value}
                        placeholder="0.00"
                        aria-label={
                            mode === "percent"
                                ? "Sales tax percentage"
                                : "Sales tax dollar amount"
                        }
                        onChange={(event) =>
                            onValueChange(event.target.value)
                        }
                    />

                    <div
                        className="amount-mode-buttons"
                        role="group"
                        aria-label="Sales tax entry type"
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