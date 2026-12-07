import { useEffect, useState } from "react";

import DiscountInput from "./components/DiscountInput";
import SalesTaxInput from "./components/SalesTaxInput";
import TipSelector from "./components/TipSelector";
import BillSplitter from "./components/BillSplitter";
import CalculationResults from "./components/CalculationResults";
import AboutTipCalculator from "./components/AboutTipCalculator";

import { calculateBill } from "./utils/calculations";
import type { AmountMode } from "./utils/calculations";

import "./App.css";

const storageKey = "pha.tipcalculator.preferences.v1";

interface Preferences {
    discountEnabled: boolean;
    discountMode: AmountMode;
    discountPercentage: string;

    salesTaxEnabled: boolean;
    salesTaxMode: AmountMode;
    salesTaxPercentage: string;

    selectedTip: string;
    customTip: string;

    tipBeforeDiscount: boolean;
    tipIncludeSalesTax: boolean;
}

const defaultPreferences: Preferences = {
    discountEnabled: false,
    discountMode: "percent",
    discountPercentage: "",

    salesTaxEnabled: false,
    salesTaxMode: "percent",
    salesTaxPercentage: "",

    selectedTip: "15",
    customTip: "",

    tipBeforeDiscount: false,
    tipIncludeSalesTax: false
};

function isAmountMode(value: unknown): value is AmountMode {
    return value === "percent" || value === "dollar";
}

function isSelectedTip(value: unknown): value is string {
    if (typeof value !== "string") {
        return false;
    }

    if (value === "custom") {
        return true;
    }

    const percentage = Number(value);

    return (
        Number.isInteger(percentage) &&
        percentage >= 10 &&
        percentage <= 25 &&
        value === percentage.toString()
    );
}

function restoreNumericString(
    value: unknown,
    fallback: string
): string {
    if (typeof value !== "string") {
        return fallback;
    }

    if (value === "") {
        return "";
    }

    const numericValue = Number(value);

    return Number.isFinite(numericValue) &&
        numericValue >= 0
        ? value
        : fallback;
}

function loadPreferences(): Preferences {
    try {
        const storedValue =
            localStorage.getItem(storageKey);

        if (!storedValue) {
            return { ...defaultPreferences };
        }

        const parsed: unknown = JSON.parse(storedValue);

        if (
            typeof parsed !== "object" ||
            parsed === null ||
            Array.isArray(parsed)
        ) {
            return { ...defaultPreferences };
        }

        const saved = parsed as Partial<Preferences>;

        return {
            discountEnabled:
                typeof saved.discountEnabled === "boolean"
                    ? saved.discountEnabled
                    : defaultPreferences.discountEnabled,

            discountMode:
                isAmountMode(saved.discountMode)
                    ? saved.discountMode
                    : defaultPreferences.discountMode,

            discountPercentage: restoreNumericString(
                saved.discountPercentage,
                defaultPreferences.discountPercentage
            ),

            salesTaxEnabled:
                typeof saved.salesTaxEnabled === "boolean"
                    ? saved.salesTaxEnabled
                    : defaultPreferences.salesTaxEnabled,

            salesTaxMode:
                isAmountMode(saved.salesTaxMode)
                    ? saved.salesTaxMode
                    : defaultPreferences.salesTaxMode,

            salesTaxPercentage: restoreNumericString(
                saved.salesTaxPercentage,
                defaultPreferences.salesTaxPercentage
            ),

            selectedTip:
                isSelectedTip(saved.selectedTip)
                    ? saved.selectedTip
                    : defaultPreferences.selectedTip,

            customTip: restoreNumericString(
                saved.customTip,
                defaultPreferences.customTip
            ),

            tipBeforeDiscount:
                typeof saved.tipBeforeDiscount === "boolean"
                    ? saved.tipBeforeDiscount
                    : defaultPreferences.tipBeforeDiscount,

            tipIncludeSalesTax:
                typeof saved.tipIncludeSalesTax === "boolean"
                    ? saved.tipIncludeSalesTax
                    : defaultPreferences.tipIncludeSalesTax
        };
    } catch {
        return { ...defaultPreferences };
    }
}

function toNumber(value: string): number {
    const numericValue = Number(value);

    return Number.isFinite(numericValue)
        ? Math.max(0, numericValue)
        : 0;
}

function isValidAmount(value: string): boolean {
    return (
        value.trim() !== "" &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0
    );
}

function App() {
    // Persistent user preferences.

    const [preferences, setPreferences] =
        useState<Preferences>(loadPreferences);

    // Transaction-specific values.

    const [billAmount, setBillAmount] =
        useState("");

    const [discountDollarAmount, setDiscountDollarAmount] =
        useState("");

    const [salesTaxDollarAmount, setSalesTaxDollarAmount] =
        useState("");

    const [numberOfPeople, setNumberOfPeople] =
        useState(1);

    // Automatically serialize preferences.

    useEffect(() => {
        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(preferences)
            );
        } catch {
            // The calculator remains functional
            // when browser storage is unavailable.
        }
    }, [preferences]);

    function updatePreference<K extends keyof Preferences>(
        key: K,
        value: Preferences[K]
    ) {
        setPreferences((previous) => ({
            ...previous,
            [key]: value
        }));
    }

    // Determine active adjustment values.

    const discountValue =
        preferences.discountMode === "percent"
            ? preferences.discountPercentage
            : discountDollarAmount;

    const salesTaxValue =
        preferences.salesTaxMode === "percent"
            ? preferences.salesTaxPercentage
            : salesTaxDollarAmount;

    const tipPercentage = toNumber(
        preferences.selectedTip === "custom"
            ? preferences.customTip
            : preferences.selectedTip
    );

    function handleDiscountValueChange(value: string) {
        if (preferences.discountMode === "percent") {
            updatePreference(
                "discountPercentage",
                value
            );
        } else {
            setDiscountDollarAmount(value);
        }
    }

    function handleSalesTaxValueChange(value: string) {
        if (preferences.salesTaxMode === "percent") {
            updatePreference(
                "salesTaxPercentage",
                value
            );
        } else {
            setSalesTaxDollarAmount(value);
        }
    }

    // Validate active inputs.

    let validationMessage = "";

    if (!isValidAmount(billAmount)) {
        validationMessage =
            "Enter your bill amount to begin.";
    } else if (
        preferences.discountEnabled &&
        !isValidAmount(discountValue)
    ) {
        validationMessage =
            "Enter the discount amount.";
    } else if (
        preferences.discountEnabled &&
        preferences.discountMode === "percent" &&
        toNumber(discountValue) > 100
    ) {
        validationMessage =
            "The discount percentage cannot exceed 100%.";
    } else if (
        preferences.salesTaxEnabled &&
        !isValidAmount(salesTaxValue)
    ) {
        validationMessage =
            "Enter the sales tax amount.";
    } else if (
        preferences.salesTaxEnabled &&
        preferences.salesTaxMode === "dollar" &&
        toNumber(salesTaxValue) > toNumber(billAmount)
    ) {
        validationMessage =
            "Sales tax cannot exceed the bill amount.";
    } else if (
        preferences.selectedTip === "custom" &&
        !isValidAmount(preferences.customTip)
    ) {
        validationMessage =
            "Enter your custom tip percentage.";
    }

    // Calculate results automatically.

    const result = calculateBill({
        billAmount: toNumber(billAmount),

        discountEnabled: preferences.discountEnabled,
        discountMode: preferences.discountMode,
        discountValue: toNumber(discountValue),

        salesTaxEnabled: preferences.salesTaxEnabled,
        salesTaxMode: preferences.salesTaxMode,
        salesTaxValue: toNumber(salesTaxValue),

        tipPercentage,

        tipBeforeDiscount:
            preferences.discountEnabled &&
            preferences.tipBeforeDiscount,

        tipIncludeSalesTax:
            preferences.salesTaxEnabled &&
            preferences.tipIncludeSalesTax,

        numberOfPeople
    });

    // Clear transaction-specific values only.

    function clearBill() {
        setBillAmount("");
        setDiscountDollarAmount("");
        setSalesTaxDollarAmount("");
        setNumberOfPeople(1);
    }

    // Restore original application preferences.

    function resetPreferences() {
        setPreferences({
            ...defaultPreferences
        });
    }

    return (
        <div className="tip-calculator-app">
            <header className="calculator-header">
                <h1>Tip &amp; Bill Split Calculator</h1>

                <p>
                    Calculate tips, apply discounts,
                    and split your restaurant bill.
                </p>
            </header>

            <main className="calculator-main">
                <div className="calculator-card">
                    <div className="calculator-inputs">
                        <section className="bill-section">
                            <label
                                className="field-label"
                                htmlFor="bill-amount"
                            >
                                Bill Amount ($)
                            </label>

                            <input
                                id="bill-amount"
                                type="number"
                                className="bill-amount-input"
                                inputMode="decimal"
                                min="0"
                                step="0.01"
                                value={billAmount}
                                placeholder="0.00"
                                onFocus={(event) =>
                                    event.target.select()
                                }
                                onChange={(event) =>
                                    setBillAmount(
                                        event.target.value
                                    )
                                }
                            />
                        </section>

                        <DiscountInput
                            enabled={
                                preferences.discountEnabled
                            }
                            mode={
                                preferences.discountMode
                            }
                            value={discountValue}
                            onEnabledChange={(value) =>
                                updatePreference(
                                    "discountEnabled",
                                    value
                                )
                            }
                            onModeChange={(value) =>
                                updatePreference(
                                    "discountMode",
                                    value
                                )
                            }
                            onValueChange={
                                handleDiscountValueChange
                            }
                        />

                        <SalesTaxInput
                            enabled={
                                preferences.salesTaxEnabled
                            }
                            mode={
                                preferences.salesTaxMode
                            }
                            value={salesTaxValue}
                            onEnabledChange={(value) =>
                                updatePreference(
                                    "salesTaxEnabled",
                                    value
                                )
                            }
                            onModeChange={(value) =>
                                updatePreference(
                                    "salesTaxMode",
                                    value
                                )
                            }
                            onValueChange={
                                handleSalesTaxValueChange
                            }
                        />

                        <TipSelector
                            selectedTip={
                                preferences.selectedTip
                            }
                            customTip={
                                preferences.customTip
                            }
                            discountEnabled={
                                preferences.discountEnabled
                            }
                            salesTaxEnabled={
                                preferences.salesTaxEnabled
                            }
                            tipBeforeDiscount={
                                preferences.tipBeforeDiscount
                            }
                            tipIncludeSalesTax={
                                preferences.tipIncludeSalesTax
                            }
                            onSelectedTipChange={(value) =>
                                updatePreference(
                                    "selectedTip",
                                    value
                                )
                            }
                            onCustomTipChange={(value) =>
                                updatePreference(
                                    "customTip",
                                    value
                                )
                            }
                            onTipBeforeDiscountChange={(value) =>
                                updatePreference(
                                    "tipBeforeDiscount",
                                    value
                                )
                            }
                            onTipIncludeSalesTaxChange={(value) =>
                                updatePreference(
                                    "tipIncludeSalesTax",
                                    value
                                )
                            }
                        />

                        <BillSplitter
                            numberOfPeople={numberOfPeople}
                            onNumberOfPeopleChange={
                                setNumberOfPeople
                            }
                        />

                        <div className="calculator-actions">
                            <button
                                type="button"
                                className="clear-bill-button"
                                onClick={clearBill}
                            >
                                Clear Bill
                            </button>

                            <button
                                type="button"
                                className="reset-preferences-button"
                                onClick={resetPreferences}
                            >
                                Reset Preferences
                            </button>
                        </div>
                    </div>

                    <div className="calculator-output">
                        {validationMessage ? (
                            <div
                                className="calculation-message"
                                role="status"
                            >
                                {validationMessage}
                            </div>
                        ) : (
                            <CalculationResults
                                result={result}
                                discountEnabled={
                                    preferences.discountEnabled
                                }
                                salesTaxEnabled={
                                    preferences.salesTaxEnabled
                                }
                                tipPercentage={tipPercentage}
                            />
                        )}
                    </div>
                </div>

                <AboutTipCalculator />
            </main>
        </div>
    );
}

export default App;