import { act, render, screen } from "@testing-library/react";
import { PlayerAge, ContractRemaining } from "./PlayerDates";

afterEach(() => {
  jest.useRealTimers();
});

it("uses the browser date after hydration and updates at UTC midnight", () => {
  jest.useFakeTimers().setSystemTime(new Date("2026-12-31T23:59:59Z"));
  const renderedAt = Date.parse("2025-12-31");
  render(
    <>
      <span>
        <PlayerAge date={new Date("2000-01-01")} renderedAt={renderedAt} />
      </span>
      <span>
        <ContractRemaining
          date={new Date("2027-01-01")}
          renderedAt={renderedAt}
        />
      </span>
    </>,
  );
  expect(screen.getByText("26")).toBeInTheDocument();
  expect(screen.getByText("Less than 1 month left")).toBeInTheDocument();
  act(() => {
    jest.advanceTimersByTime(1100);
  });
  expect(screen.getByText("27")).toBeInTheDocument();
  expect(screen.getByText("Contract expired")).toBeInTheDocument();
});
