import { EXPENSE_CATEGORIES } from "../constants/categories";
import {
  Expense,
  ExpenseCategory,
  FeedPurchase,
  FeedUnit,
  FeedUsage,
  MortalityRecord,
  PigBatch,
  Sale,
} from "../types/models";

export function getInitialPigCost(batch: PigBatch): number {
  return batch.initialQuantity * batch.purchasePricePerPig;
}

export function getBatchQuantitySold(batchId: string, sales: Sale[]): number {
  return sales
    .filter((sale) => sale.batchId === batchId)
    .reduce((total, sale) => total + sale.quantitySold, 0);
}

export function getBatchQuantityLost(batchId: string, mortalityRecords: MortalityRecord[]): number {
  return mortalityRecords
    .filter((record) => record.batchId === batchId)
    .reduce((total, record) => total + record.quantityLost, 0);
}

export function getBatchCurrentQuantity(
  batch: PigBatch,
  sales: Sale[],
  mortalityRecords: MortalityRecord[]
): number {
  return Math.max(
    batch.initialQuantity -
      getBatchQuantitySold(batch.id, sales) -
      getBatchQuantityLost(batch.id, mortalityRecords),
    0
  );
}

export function getTotalPigPurchaseCost(batches: PigBatch[]): number {
  return batches.reduce((total, batch) => total + getInitialPigCost(batch), 0);
}

export function getTotalFeedPurchaseCost(feedPurchases: FeedPurchase[]): number {
  return feedPurchases.reduce((total, purchase) => total + purchase.quantity * purchase.costPerUnit, 0);
}

export function getTotalOtherExpenses(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + expense.amount, 0);
}

export function getTotalRevenue(sales: Sale[]): number {
  return sales.reduce((total, sale) => total + sale.totalRevenue, 0);
}

export function getTotalExpenses(
  batches: PigBatch[],
  feedPurchases: FeedPurchase[],
  expenses: Expense[]
): number {
  return (
    getTotalPigPurchaseCost(batches) +
    getTotalFeedPurchaseCost(feedPurchases) +
    getTotalOtherExpenses(expenses)
  );
}

export function getEstimatedNetProfit(
  batches: PigBatch[],
  feedPurchases: FeedPurchase[],
  expenses: Expense[],
  sales: Sale[]
): number {
  return getTotalRevenue(sales) - getTotalExpenses(batches, feedPurchases, expenses);
}

export function getBatchRevenue(batchId: string, sales: Sale[]): number {
  return sales
    .filter((sale) => sale.batchId === batchId)
    .reduce((total, sale) => total + sale.totalRevenue, 0);
}

export function getBatchSpecificExpenses(batchId: string, expenses: Expense[]): number {
  return expenses
    .filter((expense) => expense.batchId === batchId)
    .reduce((total, expense) => total + expense.amount, 0);
}

export function getBatchEstimatedProfit(
  batch: PigBatch,
  sales: Sale[],
  expenses: Expense[],
  _mortalityRecords: MortalityRecord[]
): number {
  return getBatchRevenue(batch.id, sales) - getInitialPigCost(batch) - getBatchSpecificExpenses(batch.id, expenses);
}

export function getExpenseTotalsByCategory(expenses: Expense[]): Record<ExpenseCategory, number> {
  const totals = EXPENSE_CATEGORIES.reduce(
    (acc, category) => ({ ...acc, [category]: 0 }),
    {} as Record<ExpenseCategory, number>
  );

  expenses.forEach((expense) => {
    totals[expense.category] += expense.amount;
  });

  return totals;
}

export function getFeedInventorySummary(
  feedPurchases: FeedPurchase[],
  feedUsages: FeedUsage[]
): Array<{
  feedType: string;
  unit: FeedUnit;
  purchasedQuantity: number;
  usedQuantity: number;
  remainingQuantity: number;
  totalPurchaseCost: number;
}> {
  const groups = new Map<
    string,
    {
      feedType: string;
      unit: FeedUnit;
      purchasedQuantity: number;
      usedQuantity: number;
      remainingQuantity: number;
      totalPurchaseCost: number;
    }
  >();

  const getKey = (feedType: string, unit: FeedUnit) => `${feedType.trim().toLowerCase()}::${unit}`;
  const ensureGroup = (feedType: string, unit: FeedUnit) => {
    const key = getKey(feedType, unit);
    const existing = groups.get(key);

    if (existing) {
      return existing;
    }

    const next = {
      feedType: feedType.trim() || "Unknown Feed",
      unit,
      purchasedQuantity: 0,
      usedQuantity: 0,
      remainingQuantity: 0,
      totalPurchaseCost: 0,
    };
    groups.set(key, next);
    return next;
  };

  feedPurchases.forEach((purchase) => {
    const group = ensureGroup(purchase.feedType, purchase.unit);
    group.purchasedQuantity += purchase.quantity;
    group.totalPurchaseCost += purchase.quantity * purchase.costPerUnit;
  });

  feedUsages.forEach((usage) => {
    const group = ensureGroup(usage.feedType, usage.unit);
    group.usedQuantity += usage.quantityUsed;
  });

  groups.forEach((group) => {
    group.remainingQuantity = group.purchasedQuantity - group.usedQuantity;
  });

  return Array.from(groups.values()).sort((a, b) => a.feedType.localeCompare(b.feedType));
}
