import { useEffect, useState } from "react";

import DiscountInput from "./components/DiscountInput";
import SalesTaxInput from "./components/SalesTaxInput";
import TipSelector from "./components/TipSelector";
import BillSplitter from "./components/BillSplitter";
import CalculationResults from "./components/CalculationResults";
import AboutTipCalculator from "./components/AboutTipCalculator";

import { calculateBill } from "./utils/calculations";
import type { AmountMode, SalesTaxTreatment } from "./utils/calculations";

import "./App.css";

const storageKey = "pha.tipcalculator.preferences.v1";
const maxBillAmount = 999_999.99;
const maxTotalAmount = 999_999_999.99;

interface Preferences {
    discountEnabled: boolean;
    discountMode: AmountMode;
    discountPercentage: string;

    salesTaxEnabled: boolean;
    salesTaxTreatment: SalesTaxTreatment;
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
    salesTaxTreatment: "included",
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

function isSalesTaxTreatment(value: unknown): value is SalesTaxTreatment {
    return value === "included" || value === "add";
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

    return isValidAmount(value)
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

            salesTaxTreatment:
                isSalesTaxTreatment(saved.salesTaxTreatment)
                    ? saved.salesTaxTreatment
                    : defaultPreferences.salesTaxTreatment,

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

function isDecimalInput(value: string): boolean {
    return /^\d*(?:\.\d*)?$/.test(value);
}

function isValidAmount(value: string): boolean {
    return (
        isDecimalInput(value) &&
        value !== "" &&
        value !== "." &&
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
        if (!isDecimalInput(value)) {
            return;
        }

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
        if (!isDecimalInput(value)) {
            return;
        }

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
        toNumber(billAmount) > maxBillAmount
    ) {
        validationMessage =
            "Bill amount cannot exceed $999,999.99.";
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
        preferences.salesTaxMode === "percent" &&
        toNumber(salesTaxValue) > 100
    ) {
        validationMessage =
            "The sales tax percentage cannot exceed 100%.";
    } else if (
        preferences.salesTaxEnabled &&
        preferences.salesTaxMode === "dollar" &&
        preferences.salesTaxTreatment === "included" &&
        toNumber(salesTaxValue) > toNumber(billAmount)
    ) {
        validationMessage =
            "Sales tax cannot exceed the bill amount.";
    } else if (
        preferences.salesTaxEnabled &&
        preferences.salesTaxMode === "dollar" &&
        preferences.salesTaxTreatment === "add" &&
        toNumber(salesTaxValue) > maxTotalAmount
    ) {
        validationMessage =
            "Sales tax amount is too large.";
    } else if (
        preferences.selectedTip === "custom" &&
        !isValidAmount(preferences.customTip)
    ) {
        validationMessage =
            "Enter your custom tip percentage.";
    }

    // Calculate results only when inputs are valid.

    const result = validationMessage
        ? null
        : calculateBill({
            billAmount: toNumber(billAmount),

            discountEnabled: preferences.discountEnabled,
            discountMode: preferences.discountMode,
            discountValue: toNumber(discountValue),

            salesTaxEnabled: preferences.salesTaxEnabled,
            salesTaxTreatment: preferences.salesTaxTreatment,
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

    // Validate fixed-dollar discounts against
    // the original pre-tax subtotal.

    if (
        result &&
        preferences.discountEnabled &&
        preferences.discountMode === "dollar" &&
        toNumber(discountValue) > result.originalSubtotal
    ) {
        validationMessage =
            "Discount cannot exceed the pre-tax bill amount.";
    }

    // Protect against numerical overflow
    // and excessively large payment amounts.

    if (
        result &&
        !validationMessage &&
        (
            !Number.isFinite(result.totalAmount) ||
            !Number.isSafeInteger(
                Math.round(result.totalAmount * 100)
            ) ||
            result.totalAmount > maxTotalAmount
        )
    ) {
        validationMessage =
            "The calculated payment amount is too large.";
    }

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
            <nav
                className="handy-apps-nav"
                aria-label="Site navigation"
            >
                <a
                    href="https://philshandyapps.phillipgaley.com/"
                    aria-label="Phil's Handy Apps Home"
                >
                    <img
                        src={`${import.meta.env.BASE_URL}pha-home-icon.png`}
                        alt=""
                        className="parent-site-icon"
                    />
                    <span>Phil&apos;s Handy Apps</span>
                </a>
            </nav>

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
                                type="text"
                                className="bill-amount-input"
                                inputMode="decimal"
                                value={billAmount}
                                placeholder="0.00"
                                onFocus={(event) =>
                                    event.target.select()
                                }
                                onChange={(event) => {
                                    const value = event.target.value;

                                    if (isDecimalInput(value)) {
                                        setBillAmount(value);
                                    }
                                }}
                            />
                        </section>

                        <SalesTaxInput
                            enabled={
                                preferences.salesTaxEnabled
                            }
                            treatment={
                                preferences.salesTaxTreatment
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
                            onTreatmentChange={(value) =>
                                updatePreference(
                                    "salesTaxTreatment",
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
                            onCustomTipChange={(value) => {
                                if (isDecimalInput(value)) {
                                    updatePreference(
                                        "customTip",
                                        value
                                    );
                                }
                            }}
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

                    </div>

                    <div className="calculator-output">
                        {validationMessage !== "" || result === null ? (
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
                                salesTaxTreatment={
                                    preferences.salesTaxTreatment
                                }
                                tipPercentage={tipPercentage}
                            />
                        )}
                    </div>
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

                <AboutTipCalculator />
            </main>

            <footer className="app-footer">
                <nav aria-label="Footer navigation">
                    <a href="https://phillipgaley.com/about">
                        About
                    </a>

                    <span aria-hidden="true">|</span>

                    <a href="https://phillipgaley.com/contact-us">
                        Contact Us
                    </a>

                    <span aria-hidden="true">|</span>

                    <a href="https://phillipgaley.com/privacy-policy">
                        Privacy Policy
                    </a>
                </nav>
            </footer>
        </div>
    );
}

export default App;