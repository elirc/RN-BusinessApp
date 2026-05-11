import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../../components/AppButton";
import { AppCard } from "../../components/AppCard";
import { CurrencyText } from "../../components/CurrencyText";
import { EmptyState } from "../../components/EmptyState";
import { Screen } from "../../components/Screen";
import { showConfirmDialog } from "../../components/ConfirmDialog";
import { EXPENSE_CATEGORY_LABELS, PIG_BATCH_STATUS_LABELS } from "../../constants/categories";
import { colors } from "../../constants/colors";
import { useAppData } from "../../context/AppDataContext";
import { BatchDetailScreenProps } from "../../navigation/types";
import {
  getBatchCurrentQuantity,
  getBatchEstimatedProfit,
  getBatchQuantityLost,
  getBatchQuantitySold,
  getBatchRevenue,
  getBatchSpecificExpenses,
  getInitialPigCost,
} from "../../utils/calculations";
import { formatCurrency } from "../../utils/currency";
import { formatDisplayDate } from "../../utils/dates";

export function BatchDetailScreen({ navigation, route }: BatchDetailScreenProps) {
  const {
    pigBatches,
    sales,
    feedUsages,
    expenses,
    mortalityRecords,
    deletePigBatch,
  } = useAppData();
  const batchId = route.params?.batchId as string | undefined;
  const batch = pigBatches.find((item) => item.id === batchId);

  if (!batch) {
    return (
      <Screen>
        <EmptyState title="Batch not found." message="This batch may have been deleted." actionLabel="Back" onAction={() => navigation.goBack()} />
      </Screen>
    );
  }

  const batchSales = sales.filter((sale) => sale.batchId === batch.id).sort((a, b) => b.saleDate.localeCompare(a.saleDate));
  const batchFeedUsages = feedUsages.filter((usage) => usage.batchId === batch.id).sort((a, b) => b.usageDate.localeCompare(a.usageDate));
  const batchExpenses = expenses.filter((expense) => expense.batchId === batch.id).sort((a, b) => b.expenseDate.localeCompare(a.expenseDate));
  const batchMortality = mortalityRecords.filter((record) => record.batchId === batch.id).sort((a, b) => b.lossDate.localeCompare(a.lossDate));
  const currentQuantity = getBatchCurrentQuantity(batch, sales, mortalityRecords);
  const soldQuantity = getBatchQuantitySold(batch.id, sales);
  const lostQuantity = getBatchQuantityLost(batch.id, mortalityRecords);
  const revenue = getBatchRevenue(batch.id, sales);
  const specificExpenses = getBatchSpecificExpenses(batch.id, expenses);
  const profit = getBatchEstimatedProfit(batch, sales, expenses, mortalityRecords);

  const handleDelete = () => {
    if (batchSales.length || batchFeedUsages.length || batchExpenses.length || batchMortality.length) {
      Alert.alert(
        "Batch has related records",
        "This batch has related records. Delete those records first before deleting the batch."
      );
      return;
    }

    showConfirmDialog({
      title: "Delete this batch?",
      message:
        "This action cannot be undone. Deleting this batch will not automatically delete related sales, expenses, feed usage, or mortality records.",
      onConfirm: () =>
        deletePigBatch(batch.id)
          .then(() => navigation.goBack())
          .catch(() => Alert.alert("Delete failed", "Please try again.")),
    });
  };

  return (
    <Screen>
      <AppCard style={styles.summaryCard}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.title}>{batch.name}</Text>
            <Text style={styles.meta}>{PIG_BATCH_STATUS_LABELS[batch.status]} • Purchased {formatDisplayDate(batch.purchaseDate)}</Text>
            {batch.supplierName ? <Text style={styles.meta}>Supplier: {batch.supplierName}</Text> : null}
          </View>
          <Text style={styles.current}>{currentQuantity} pigs</Text>
        </View>

        <View style={styles.metricGrid}>
          <Metric label="Initial quantity" value={`${batch.initialQuantity}`} />
          <Metric label="Current quantity" value={`${currentQuantity}`} />
          <Metric label="Sold quantity" value={`${soldQuantity}`} />
          <Metric label="Lost quantity" value={`${lostQuantity}`} />
          <Metric label="Initial pig cost" currency={getInitialPigCost(batch)} />
          <Metric label="Batch expenses" currency={specificExpenses} />
          <Metric label="Revenue" currency={revenue} variant="positive" />
          <Metric label="Estimated profit" currency={profit} variant={profit >= 0 ? "positive" : "negative"} />
        </View>

        {batch.notes ? <Text style={styles.notes}>{batch.notes}</Text> : null}
      </AppCard>

      <View style={styles.quickActions}>
        <AppButton title="Add Sale" onPress={() => navigation.navigate("SaleForm", { batchId: batch.id })} style={styles.quickActionButton} />
        <AppButton title="Feed Usage" variant="secondary" onPress={() => navigation.navigate("FeedUsageForm", { batchId: batch.id })} style={styles.quickActionButton} />
        <AppButton title="Expense" variant="secondary" onPress={() => navigation.navigate("ExpenseForm", { batchId: batch.id })} style={styles.quickActionButton} />
        <AppButton title="Loss" variant="secondary" onPress={() => navigation.navigate("MortalityForm", { batchId: batch.id })} style={styles.quickActionButton} />
      </View>

      <View style={styles.manageActions}>
        <AppButton title="Edit Batch" variant="secondary" onPress={() => navigation.navigate("BatchForm", { batchId: batch.id })} style={styles.manageButton} />
        <AppButton title="Delete Batch" variant="danger" onPress={handleDelete} style={styles.manageButton} />
      </View>

      <Section title="Sales">
        {batchSales.length === 0 ? (
          <Text style={styles.emptyLine}>No sales for this batch yet.</Text>
        ) : (
          batchSales.map((sale) => (
            <SmallRecord key={sale.id} title={`${sale.quantitySold} pigs sold`} detail={`${formatCurrency(sale.totalRevenue)} • ${formatDisplayDate(sale.saleDate)}`} />
          ))
        )}
      </Section>

      <Section title="Feed usage">
        {batchFeedUsages.length === 0 ? (
          <Text style={styles.emptyLine}>No feed usage recorded.</Text>
        ) : (
          batchFeedUsages.map((usage) => (
            <SmallRecord key={usage.id} title={usage.feedType} detail={`${usage.quantityUsed} ${usage.unit} • ${formatDisplayDate(usage.usageDate)}`} />
          ))
        )}
      </Section>

      <Section title="Expenses">
        {batchExpenses.length === 0 ? (
          <Text style={styles.emptyLine}>No batch-specific expenses.</Text>
        ) : (
          batchExpenses.map((expense) => (
            <SmallRecord
              key={expense.id}
              title={EXPENSE_CATEGORY_LABELS[expense.category]}
              detail={`${formatCurrency(expense.amount)} • ${formatDisplayDate(expense.expenseDate)}`}
            />
          ))
        )}
      </Section>

      <Section title="Mortality / loss">
        {batchMortality.length === 0 ? (
          <Text style={styles.emptyLine}>No mortality or loss records.</Text>
        ) : (
          batchMortality.map((record) => (
            <SmallRecord
              key={record.id}
              title={`${record.quantityLost} pigs lost`}
              detail={`${record.reason ?? "No reason"} • ${formatDisplayDate(record.lossDate)}`}
            />
          ))
        )}
      </Section>
    </Screen>
  );
}

function Metric({
  label,
  value,
  currency,
  variant = "neutral",
}: {
  label: string;
  value?: string;
  currency?: number;
  variant?: "neutral" | "positive" | "negative";
}) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      {currency !== undefined ? (
        <CurrencyText amount={currency} variant={variant} style={styles.metricValue} />
      ) : (
        <Text style={styles.metricValue}>{value}</Text>
      )}
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function SmallRecord({ title, detail }: { title: string; detail: string }) {
  return (
    <AppCard style={styles.smallRecord}>
      <Text style={styles.recordTitle}>{title}</Text>
      <Text style={styles.recordDetail}>{detail}</Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    gap: 14,
  },
  headerRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: colors.text,
    fontSize: 23,
    fontWeight: "900",
  },
  meta: {
    color: colors.mutedText,
    fontSize: 13,
  },
  current: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "900",
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metric: {
    minWidth: "47%",
    gap: 3,
  },
  metricLabel: {
    color: colors.mutedText,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  metricValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },
  notes: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  quickActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quickActionButton: {
    minWidth: "47%",
  },
  manageActions: {
    flexDirection: "row",
    gap: 8,
  },
  manageButton: {
    flex: 1,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  sectionBody: {
    gap: 8,
  },
  emptyLine: {
    color: colors.mutedText,
    fontSize: 14,
  },
  smallRecord: {
    gap: 4,
  },
  recordTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  recordDetail: {
    color: colors.mutedText,
    fontSize: 13,
  },
});
