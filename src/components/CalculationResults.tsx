import type { CalculatorResult, SalesTaxTreatment } from "../utils/calculations";

interface CalculationResultsProps {
    result: CalculatorResult;
    discountEnabled: boolean;
    salesTaxEnabled: boolean;
    salesTaxTreatment: SalesTaxTreatment;
    tipPercentage: number;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
});

function formatCurrency(value: number): string {
    return currencyFormatter.format(value);
}

export default function CalculationResults({
    result,
    discountEnabled,
    salesTaxEnabled,
    salesTaxTreatment,
    tipPercentage
}: CalculationResultsProps) {
    const addingSalesTax =
        salesTaxEnabled && salesTaxTreatment === "add";

    const extraCentCount =
        result.extraCentPerPersonCount;

    const regularShareCount =
        result.numberOfPeople - extraCentCount;

    const higherShare =
        result.totalPerPerson + 0.01;

    return (
        <section className="calculation-results">
            <h2 className="results-heading">
                Calculation Results
            </h2>

            <div
                className="results-summary"
                aria-live="polite"
            >
                {discountEnabled && (
                    <div className="result-row discount-savings discount-summary">
                        <span>Discount Savings</span>

                        <span>
                            −{formatCurrency(
                                result.discountSavings
                            )}
                        </span>
                    </div>
                )}

                <div className="primary-results">
                    <div className="primary-result tip-result">
                        <span className="primary-result-label">
                            Tip Amount ({tipPercentage}%)
                        </span>

                        <strong className="primary-result-value">
                            {formatCurrency(result.tipAmount)}
                        </strong>
                    </div>

                    <div className="primary-result total-result">
                        <span className="primary-result-label">
                            Total Payment
                        </span>

                        <strong className="primary-result-value">
                            {formatCurrency(result.totalAmount)}
                        </strong>
                    </div>
                </div>

                {result.numberOfPeople > 1 && (
                    <div className="split-results">
                        <h3 className="split-results-heading">
                            Payment Per Person
                        </h3>

                        <div className="split-result-value">
                            {formatCurrency(
                                result.totalPerPerson
                            )}

                            {extraCentCount > 0 && (
                                <>
                                    {" – "}
                                    {formatCurrency(higherShare)}
                                </>
                            )}
                        </div>

                        {extraCentCount > 0 && (
                            <div className="split-details">
                                <p>
                                    {extraCentCount}{" "}
                                    {extraCentCount === 1
                                        ? "person pays"
                                        : "people pay"}{" "}
                                    {formatCurrency(higherShare)}
                                    {extraCentCount > 1
                                        ? " each."
                                        : "."}
                                </p>

                                <p>
                                    {regularShareCount}{" "}
                                    {regularShareCount === 1
                                        ? "person pays"
                                        : "people pay"}{" "}
                                    {formatCurrency(
                                        result.totalPerPerson
                                    )}
                                    {regularShareCount > 1
                                        ? " each."
                                        : "."}
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {(discountEnabled || salesTaxEnabled) && (
                <details className="calculation-details">
                    <summary className="calculation-details-summary">
                        <span className="details-closed-label">
                            View Calculation Details
                        </span>

                        <span className="details-open-label">
                            Hide Calculation Details
                        </span>
                    </summary>

                    <div className="results-breakdown">
                        <div className="result-row">
                            <span>Original Bill Amount</span>

                            <span>
                                {formatCurrency(
                                    result.originalBillAmount
                                )}
                            </span>
                        </div>

                        {salesTaxEnabled && !addingSalesTax && (
                            <div className="result-row">
                                <span>Before-Tax Subtotal</span>

                                <span>
                                    {formatCurrency(
                                        result.originalSubtotal
                                    )}
                                </span>
                            </div>
                        )}

                        {discountEnabled && result.discountAmount > 0 && (
                            <div className="result-row discount-savings">
                                <span>Discount Amount</span>

                                <span>
                                    −{formatCurrency(
                                        result.discountAmount
                                    )}
                                </span>
                            </div>
                        )}

                        {discountEnabled && (
                            <div className="result-row">
                                <span>Discounted Subtotal</span>

                                <span>
                                    {formatCurrency(
                                        result.discountedSubtotal
                                    )}
                                </span>
                            </div>
                        )}

                        {salesTaxEnabled && (discountEnabled || addingSalesTax) && (
                            <div className="result-row">
                                <span>
                                    {discountEnabled
                                        ? "Adjusted Sales Tax"
                                        : "Sales Tax"}
                                </span>

                                <span>
                                    {formatCurrency(
                                        result.adjustedSalesTax
                                    )}
                                </span>
                            </div>
                        )}

                        {(discountEnabled || addingSalesTax) && (
                            <div className="result-row adjusted-bill">
                                <span>Adjusted Bill Amount</span>

                                <span>
                                    {formatCurrency(
                                        result.adjustedBillAmount
                                    )}
                                </span>
                            </div>
                        )}

                        {tipPercentage > 0 && (
                            <div className="result-row tip-basis">
                                <span>Amount Subject to Tip</span>

                                <span>
                                    {formatCurrency(result.tipBasis)}
                                </span>
                            </div>
                        )}
                    </div>
                </details>
            )}
        </section>
    );
}