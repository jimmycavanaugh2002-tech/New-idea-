import { describe, expect, it } from "vitest";
import type { Item, OwnershipTask, Warranty } from "@prisma/client";
import {
  averageHealth,
  computeItemHealth,
  daysBetween,
  formatOwnershipDuration,
  formatRelativeDays,
  whatAmIForgetting,
  whatShouldIKnow,
} from "./ownership";

const NOW = new Date("2026-08-10T12:00:00.000Z");

function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: "item_1",
    userId: "user_1",
    name: "2025 GMC Sierra",
    category: "VEHICLE",
    brand: "GMC",
    model: "Sierra",
    serialNumber: null,
    purchaseDate: new Date("2025-03-01T00:00:00.000Z"),
    purchasePrice: 48000,
    retailer: null,
    photoUrl: null,
    currentMileage: 18500,
    notes: null,
    status: "ACTIVE",
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function makeWarranty(overrides: Partial<Warranty> = {}): Warranty {
  return {
    id: "warranty_1",
    itemId: "item_1",
    provider: "GMC",
    coverageSummary: null,
    exclusions: null,
    claimInstructions: null,
    startDate: null,
    expirationDate: addDays(NOW, 41 * 30),
    source: "manual",
    createdAt: NOW,
    ...overrides,
  };
}

function makeTask(overrides: Partial<OwnershipTask> = {}): OwnershipTask {
  return {
    id: "task_1",
    itemId: "item_1",
    title: "Oil service",
    category: "MAINTENANCE",
    dueDate: null,
    dueMileage: null,
    intervalDays: null,
    intervalMiles: null,
    lastDoneDate: null,
    lastDoneMileage: null,
    completedAt: null,
    notes: null,
    createdAt: NOW,
    ...overrides,
  };
}

describe("daysBetween", () => {
  it("returns 0 for the same day", () => {
    expect(daysBetween(NOW, NOW)).toBe(0);
  });

  it("is positive for future dates and negative for past dates", () => {
    expect(daysBetween(NOW, addDays(NOW, 10))).toBe(10);
    expect(daysBetween(NOW, addDays(NOW, -10))).toBe(-10);
  });
});

describe("formatRelativeDays", () => {
  it("uses days under 60", () => {
    expect(formatRelativeDays(1)).toBe("1 day");
    expect(formatRelativeDays(45)).toBe("45 days");
  });

  it("switches to months between 60 days and 2 years", () => {
    expect(formatRelativeDays(90)).toBe("3 months");
  });

  it("switches to years past 2 years", () => {
    expect(formatRelativeDays(800)).toBe("2 years");
  });
});

describe("formatOwnershipDuration", () => {
  it("describes how long an item has been owned", () => {
    expect(formatOwnershipDuration(addDays(NOW, -400), NOW)).toBe("Owned for 1 year");
  });

  it("handles same-day acquisition", () => {
    expect(formatOwnershipDuration(NOW, NOW)).toBe("Acquired today");
  });
});

describe("computeItemHealth", () => {
  it("returns a neutral empty state when nothing is tracked", () => {
    const health = computeItemHealth(makeItem(), [], [], NOW);
    expect(health.score).toBe(100);
    expect(health.rows).toHaveLength(1);
    expect(health.rows[0].level).toBe("neutral");
  });

  it("marks a warranty green when far from expiring", () => {
    const item = makeItem();
    const warranty = makeWarranty({ expirationDate: addDays(NOW, 41 * 30) });
    const health = computeItemHealth(item, [warranty], [], NOW);
    expect(health.rows[0].level).toBe("green");
    expect(health.rows[0].detail).toContain("Expires in");
    expect(health.score).toBe(100);
  });

  it("marks a warranty yellow inside the 60 day warning window", () => {
    const item = makeItem();
    const warranty = makeWarranty({ expirationDate: addDays(NOW, 30) });
    const health = computeItemHealth(item, [warranty], [], NOW);
    expect(health.rows[0].level).toBe("yellow");
    expect(health.score).toBe(94);
  });

  it("marks an expired warranty red", () => {
    const item = makeItem();
    const warranty = makeWarranty({ expirationDate: addDays(NOW, -5) });
    const health = computeItemHealth(item, [warranty], [], NOW);
    expect(health.rows[0].level).toBe("red");
    expect(health.rows[0].detail).toContain("Overdue");
    expect(health.score).toBe(82);
  });

  it("computes mileage-based maintenance status from current mileage", () => {
    const item = makeItem({ currentMileage: 18800 });
    const task = makeTask({ title: "Oil service", dueMileage: 19000 });
    const health = computeItemHealth(item, [], [task], NOW);
    expect(health.rows[0].level).toBe("yellow");
    expect(health.rows[0].detail).toBe("Due in ~200 miles");
  });

  it("treats an open recall as red regardless of dates", () => {
    const item = makeItem();
    const task = makeTask({ title: "Recall", category: "RECALL" });
    const health = computeItemHealth(item, [], [task], NOW);
    expect(health.rows[0].level).toBe("red");
    expect(health.rows[0].detail).toBe("Action recommended");
  });

  it("excludes completed tasks from status rows", () => {
    const item = makeItem();
    const task = makeTask({ category: "RECALL", completedAt: NOW });
    const health = computeItemHealth(item, [], [task], NOW);
    expect(health.rows[0].level).toBe("neutral");
  });

  it("orders rows red, then yellow, then green", () => {
    const item = makeItem({ currentMileage: 18500 });
    const warranty = makeWarranty({ expirationDate: addDays(NOW, 41 * 30) }); // green
    const oil = makeTask({ id: "t1", title: "Oil service", dueMileage: 18900 }); // yellow (400mi)
    const recall = makeTask({ id: "t2", title: "Recall", category: "RECALL" }); // red
    const health = computeItemHealth(item, [warranty], [oil, recall], NOW);
    expect(health.rows.map((r) => r.level)).toEqual(["red", "yellow", "green"]);
  });
});

describe("whatShouldIKnow", () => {
  it("reassures when everything is green", () => {
    const health = computeItemHealth(makeItem(), [makeWarranty({ expirationDate: addDays(NOW, 500) })], [], NOW);
    expect(whatShouldIKnow("MacBook Pro", health)).toContain("no action needed");
  });

  it("summarizes concerns in plain language", () => {
    const item = makeItem();
    const task = makeTask({ title: "Recall", category: "RECALL" });
    const health = computeItemHealth(item, [], [task], NOW);
    const summary = whatShouldIKnow("2025 GMC Sierra", health);
    expect(summary).toContain("2025 GMC Sierra");
    expect(summary.toLowerCase()).toContain("recall");
  });
});

describe("whatAmIForgetting", () => {
  it("collects non-green rows across items, most urgent first", () => {
    const laptopHealth = computeItemHealth(
      makeItem({ id: "laptop", name: "MacBook Pro" }),
      [makeWarranty({ id: "w1", itemId: "laptop", expirationDate: addDays(NOW, 20) })],
      [],
      NOW
    );
    const carHealth = computeItemHealth(
      makeItem({ id: "car", name: "GMC Sierra" }),
      [],
      [makeTask({ id: "recall1", itemId: "car", category: "RECALL" })],
      NOW
    );

    const forgotten = whatAmIForgetting([
      { itemId: "laptop", itemName: "MacBook Pro", health: laptopHealth },
      { itemId: "car", itemName: "GMC Sierra", health: carHealth },
    ]);

    expect(forgotten).toHaveLength(2);
    expect(forgotten[0].itemName).toBe("GMC Sierra");
    expect(forgotten[0].row.level).toBe("red");
    expect(forgotten[1].itemName).toBe("MacBook Pro");
  });

  it("returns an empty list when every item is green", () => {
    const health = computeItemHealth(makeItem(), [makeWarranty({ expirationDate: addDays(NOW, 400) })], [], NOW);
    const forgotten = whatAmIForgetting([{ itemId: "item_1", itemName: "Sierra", health }]);
    expect(forgotten).toHaveLength(0);
  });
});

describe("averageHealth", () => {
  it("defaults to 100 with no items", () => {
    expect(averageHealth([])).toBe(100);
  });

  it("rounds the mean score", () => {
    expect(averageHealth([100, 82, 94])).toBe(92);
  });
});
