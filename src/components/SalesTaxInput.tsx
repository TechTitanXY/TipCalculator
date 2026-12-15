import type {
    AmountMode,
    SalesTaxTreatment
} from "../utils/calculations";

interface SalesTaxInputProps {
    enabled: boolean;
    treatment: SalesTaxTreatment;
    mode: AmountMode;
    value: string;

    onEnabledChange: (enabled: boolean) => void;
    onTreatmentChange: (treatment: SalesTaxTreatment) => void;
    onModeChange: (mode: AmountMode) => void;
    onValueChange: (value: string) => void;
}

export default function SalesTaxInput({
    enabled,
    treatment,
    mode,
    value,
    onEnabledChange,
    onTreatmentChange,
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
                    <strong>Sales Tax</strong>
                </span>
            </label>

            {enabled && (
                <>
                    <fieldset className="sales-tax-treatment">
                        <legend>Sales Tax Treatment</legend>

                        <label className="sales-tax-treatment-option">
                            <input
                                type="radio"
                                name="sales-tax-treatment"
                                value="included"
                                checked={treatment === "included"}
                                onChange={() =>
                                    onTreatmentChange("included")
                                }
                            />
                            <span>Tax already included in Bill Amount</span>
                        </label>

                        <label className="sales-tax-treatment-option">
                            <input
                                type="radio"
                                name="sales-tax-treatment"
                                value="add"
                                checked={treatment === "add"}
                                onChange={() =>
                                    onTreatmentChange("add")
                                }
                            />
                            <span>Add sales tax to Bill Amount</span>
                        </label>
                    </fieldset>

                    <div className="adjustment-controls">
                        <input
                            type="text"
                            className="adjustment-value"
                            inputMode="decimal"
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
                </>
            )}
        </section>
    );
}