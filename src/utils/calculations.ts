export type AmountMode = "percent" | "dollar";
export type SalesTaxTreatment = "included" | "add";

export interface CalculatorInput {
    billAmount: number;

    discountEnabled: boolean;
    discountMode: AmountMode;
    discountValue: number;

    salesTaxEnabled: boolean;
    salesTaxTreatment?: SalesTaxTreatment;
    salesTaxMode: AmountMode;
    salesTaxValue: number;

    tipPercentage: number;
    tipBeforeDiscount: boolean;
    tipIncludeSalesTax: boolean;

    numberOfPeople: number;

    reduceTaxWithDiscount?: boolean;
}

export interface CalculatorResult {
    originalBillAmount: number;
    originalSubtotal: number;
    originalSalesTax: number;

    discountAmount: number;
    discountSavings: number;
    discountedSubtotal: number;

    adjustedSalesTax: number;
    adjustedBillAmount: number;

    tipBasis: number;
    tipAmount: number;

    totalAmount: number;
    totalPerPerson: number;
    numberOfPeople: number;

    extraCentPerPersonCount: number;
}

function nonNegative(value: number): number {
    return Number.isFinite(value)
        ? Math.max(0, value)
        : 0;
}

function roundCents(value: number): number {
    return Math.round(value + 0.00000001);
}

function toCents(value: number): number {
    return roundCents(nonNegative(value) * 100);
}

function fromCents(value: number): number {
    return value / 100;
}

export function calculateBill(
    input: CalculatorInput
): CalculatorResult {
    const originalBillAmount =
        toCents(input.billAmount);

    const numberOfPeople = Math.max(
        1,
        Math.floor(nonNegative(input.numberOfPeople))
    );

    // 1. Determine the original subtotal and sales tax.

    const salesTaxTreatment =
        input.salesTaxTreatment ?? "included";

    let originalSubtotal = originalBillAmount;
    let originalSalesTax = 0;
    let salesTaxRate = 0;

    if (input.salesTaxEnabled) {
        const taxValue =
            nonNegative(input.salesTaxValue);

        if (input.salesTaxMode === "percent") {
            salesTaxRate = taxValue / 100;

            if (salesTaxTreatment === "add") {
                originalSalesTax = roundCents(
                    originalSubtotal * salesTaxRate
                );
            } else {
                originalSubtotal = roundCents(
                    originalBillAmount / (1 + salesTaxRate)
                );

                originalSalesTax =
                    originalBillAmount - originalSubtotal;
            }
        } else {
            if (salesTaxTreatment === "add") {
                originalSalesTax = toCents(taxValue);
            } else {
                originalSalesTax = Math.min(
                    originalBillAmount,
                    toCents(taxValue)
                );

                originalSubtotal =
                    originalBillAmount - originalSalesTax;
            }

            // A fixed-dollar tax represents the tax before discount.
            // Derive its equivalent rate from the original subtotal.

            if (originalSubtotal > 0) {
                salesTaxRate =
                    originalSalesTax / originalSubtotal;
            }
        }
    }

    // 2. Calculate discount.

    let discountAmount = 0;

    if (input.discountEnabled) {
        const discountValue =
            nonNegative(input.discountValue);

        if (input.discountMode === "percent") {
            discountAmount = roundCents(
                originalSubtotal *
                Math.min(discountValue, 100) / 100
            );
        } else {
            discountAmount = toCents(discountValue);
        }

        discountAmount = Math.min(
            discountAmount,
            originalSubtotal
        );
    }

    const discountedSubtotal =
        originalSubtotal - discountAmount;

    // 3. Recalculate sales tax after discount.

    let adjustedSalesTax = originalSalesTax;

    const reduceTaxWithDiscount =
        input.reduceTaxWithDiscount ?? true;

    if (
        input.salesTaxEnabled &&
        discountAmount > 0 &&
        reduceTaxWithDiscount
    ) {
        adjustedSalesTax = roundCents(
            discountedSubtotal * salesTaxRate
        );
    }

    const adjustedBillAmount =
        discountedSubtotal + adjustedSalesTax;

    // Discount savings include the reduction in sales tax,
    // but exclude any change in the discretionary tip.

    const discountSavings =
        discountAmount + originalSalesTax - adjustedSalesTax;

    // 4. Determine the amount to be tipped.

    let tipBasis = input.tipBeforeDiscount
        ? originalSubtotal
        : discountedSubtotal;

    if (input.tipIncludeSalesTax) {
        tipBasis += input.tipBeforeDiscount
            ? originalSalesTax
            : adjustedSalesTax;
    }

    // 5. Calculate the tip.

    const tipPercentage =
        nonNegative(input.tipPercentage);

    const tipAmount = roundCents(
        tipBasis * tipPercentage / 100
    );

    // 6. Calculate total payment.

    const totalAmount =
        adjustedBillAmount + tipAmount;

    // 7. Calculate each person's share.
    // Retain leftover pennies for exact splitting.

    const totalPerPerson = Math.floor(
        totalAmount / numberOfPeople
    );

    const extraCentPerPersonCount =
        totalAmount % numberOfPeople;

    return {
        originalBillAmount:
            fromCents(originalBillAmount),

        originalSubtotal:
            fromCents(originalSubtotal),

        originalSalesTax:
            fromCents(originalSalesTax),

        discountAmount:
            fromCents(discountAmount),

        discountSavings:
            fromCents(discountSavings),

        discountedSubtotal:
            fromCents(discountedSubtotal),

        adjustedSalesTax:
            fromCents(adjustedSalesTax),

        adjustedBillAmount:
            fromCents(adjustedBillAmount),

        tipBasis:
            fromCents(tipBasis),

        tipAmount:
            fromCents(tipAmount),

        totalAmount:
            fromCents(totalAmount),

        totalPerPerson:
            fromCents(totalPerPerson),

        numberOfPeople,

        extraCentPerPersonCount
    };
}