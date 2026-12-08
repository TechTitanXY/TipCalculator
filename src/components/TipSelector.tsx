interface TipSelectorProps {
    selectedTip: string;
    customTip: string;

    discountEnabled: boolean;
    salesTaxEnabled: boolean;

    tipBeforeDiscount: boolean;
    tipIncludeSalesTax: boolean;

    onSelectedTipChange: (value: string) => void;
    onCustomTipChange: (value: string) => void;

    onTipBeforeDiscountChange: (value: boolean) => void;
    onTipIncludeSalesTaxChange: (value: boolean) => void;
}

const tipPercentages = Array.from(
    { length: 16 },
    (_, index) => index + 10
);

export default function TipSelector({
    selectedTip,
    customTip,
    discountEnabled,
    salesTaxEnabled,
    tipBeforeDiscount,
    tipIncludeSalesTax,
    onSelectedTipChange,
    onCustomTipChange,
    onTipBeforeDiscountChange,
    onTipIncludeSalesTaxChange
}: TipSelectorProps) {
    const activePreferenceCount =
        Number(discountEnabled && tipBeforeDiscount) +
        Number(salesTaxEnabled && tipIncludeSalesTax);

    return (
        <section className="tip-section">
            <label
                className="field-label"
                htmlFor="tip-percentage"
            >
                Tip Percentage
            </label>

            <select
                id="tip-percentage"
                className="tip-percentage-select"
                value={selectedTip}
                onChange={(event) =>
                    onSelectedTipChange(event.target.value)
                }
            >
                {tipPercentages.map((percentage) => (
                    <option
                        key={percentage}
                        value={percentage.toString()}
                    >
                        {percentage}%
                    </option>
                ))}

                <option value="custom">
                    Custom...
                </option>
            </select>

            {selectedTip === "custom" && (
                <div className="custom-tip-controls">
                    <label
                        className="field-label"
                        htmlFor="custom-tip"
                    >
                        Custom Tip (%)
                    </label>

                    <input
                        id="custom-tip"
                        type="number"
                        className="custom-tip-value"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        value={customTip}
                        placeholder="0.00"
                        onChange={(event) =>
                            onCustomTipChange(event.target.value)
                        }
                    />
                </div>
            )}

            {(discountEnabled || salesTaxEnabled) && (
                <details className="tip-preferences-details">
                    <summary className="tip-preferences-summary">
                        <span>
                            Tip Calculation Preferences
                        </span>

                        {activePreferenceCount > 0 && (
                            <span className="active-preferences-indicator">
                                {activePreferenceCount} active
                            </span>
                        )}
                    </summary>

                    <div className="tip-preferences">
                        {discountEnabled && (
                            <label className="tip-preference-checkbox">
                                <input
                                    type="checkbox"
                                    checked={tipBeforeDiscount}
                                    onChange={(event) =>
                                        onTipBeforeDiscountChange(
                                            event.target.checked
                                        )
                                    }
                                />

                                <span>
                                    Calculate tip before discount
                                </span>
                            </label>
                        )}

                        {salesTaxEnabled && (
                            <label className="tip-preference-checkbox">
                                <input
                                    type="checkbox"
                                    checked={tipIncludeSalesTax}
                                    onChange={(event) =>
                                        onTipIncludeSalesTaxChange(
                                            event.target.checked
                                        )
                                    }
                                />

                                <span>
                                    Include sales tax in calculating tip
                                </span>
                            </label>
                        )}
                    </div>
                </details>
            )}
        </section>
    );
}