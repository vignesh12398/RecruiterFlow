
import { describe, expect, it } from "vitest";
import { calculateBalances } from "../utils/balance";
import { sampleData } from "../data/sampleData";

describe("calculateBalances", () => {
  it("calculates balances for all members", () => {
    const balances = calculateBalances(
      sampleData.members,
      sampleData.expenses
    );

    expect(Object.values(balances).reduce((sum, value) => sum + value, 0))
      .toBe(0);

    expect(Object.keys(balances)).toHaveLength(5);
  });

  it("returns zero balances when there are no expenses", () => {
    const balances = calculateBalances(sampleData.members, []);

    expect(Object.values(balances).every((balance) => balance === 0))
      .toBe(true);
  });
});
