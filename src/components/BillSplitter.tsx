interface BillSplitterProps {
    numberOfPeople: number;

    onNumberOfPeopleChange: (value: number) => void;
}

const minimumPeople = 1;
const maximumPeople = 999;

export default function BillSplitter({
    numberOfPeople,
    onNumberOfPeopleChange
}: BillSplitterProps) {
    function updateNumberOfPeople(value: number) {
        if (!Number.isFinite(value)) {
            return;
        }

        const adjustedValue = Math.min(
            maximumPeople,
            Math.max(
                minimumPeople,
                Math.floor(value)
            )
        );

        onNumberOfPeopleChange(adjustedValue);
    }

    return (
        <section className="bill-splitter-section">
            <label
                className="field-label"
                htmlFor="number-of-people"
            >
                Split Between
            </label>

            <div className="bill-splitter-controls">
                <button
                    type="button"
                    className="splitter-button"
                    aria-label="Decrease number of people"
                    disabled={
                        numberOfPeople <= minimumPeople
                    }
                    onClick={() =>
                        updateNumberOfPeople(
                            numberOfPeople - 1
                        )
                    }
                >
                    −
                </button>

                <input
                    id="number-of-people"
                    type="number"
                    className="splitter-value"
                    inputMode="numeric"
                    min={minimumPeople}
                    max={maximumPeople}
                    step="1"
                    value={numberOfPeople}
                    onFocus={(event) =>
                        event.target.select()
                    }
                    onChange={(event) =>
                        updateNumberOfPeople(
                            Number(event.target.value)
                        )
                    }
                />

                <button
                    type="button"
                    className="splitter-button"
                    aria-label="Increase number of people"
                    disabled={
                        numberOfPeople >= maximumPeople
                    }
                    onClick={() =>
                        updateNumberOfPeople(
                            numberOfPeople + 1
                        )
                    }
                >
                    +
                </button>

                <span className="splitter-unit">
                    {numberOfPeople === 1
                        ? "Person"
                        : "People"}
                </span>
            </div>
        </section>
    );
}