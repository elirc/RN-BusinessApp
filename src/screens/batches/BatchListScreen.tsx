import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../../components/AppButton";
import { AppCard } from "../../components/AppCard";
import { CurrencyText } from "../../components/CurrencyText";
import { EmptyState } from "../../components/EmptyState";
import { Screen } from "../../components/Screen";
import { showConfirmDialog } from "../../components/ConfirmDialog";
import { PIG_BATCH_STATUS_LABELS } from "../../constants/categories";
import { colors } from "../../constants/colors";
import { useAppData } from "../../context/AppDataContext";
import { BatchListScreenProps } from "../../navigation/types";
import {
  getBatchCurrentQuantity,
  getBatchEstimatedProfit,
  getBatchRevenue,
  getBatchSpecificExpenses,
  getInitialPigCost,
} from "../../utils/calculations";
import { formatDisplayDate } from "../../utils/dates";

export function BatchListScreen({ navigation }: BatchListScreenProps) {
  const { pigBatches, sales, expenses, mortalityRecords, feedUsages, deletePigBatch } = useAppData();
  const sortedBatches = [...pigBatches].sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate));

  const handleDelete = (batchId: string) => {
    const hasRelatedRecords =
      sales.some((sale) => sale.batchId === batchId) ||
      expenses.some((expense) => expense.batchId === batchId) ||
      feedUsages.some((usage) => usage.batchId === batchId) ||
      mortalityRecords.some((record) => record.batchId === batchId);

    if (hasRelatedRecords) {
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
      onConfirm: () => deletePigBatch(batchId).catch(() => Alert.alert("Delete failed", "Please try again.")),
    });
  };

  return (
    <Screen>
      <AppButton title="Add Batch" onPress={() => navigation.navigate("BatchForm")} />

      {sortedBatches.length === 0 ? (
        <EmptyState
          title="No pig batches yet."
          message="Add your first batch to start tracking your piggery."
          actionLabel="Add Batch"
          onAction={() => navigation.navigate("BatchForm")}
        />
      ) : (
        sortedBatches.map((batch) => {
          const currentQuantity = getBatchCurrentQuantity(batch, sales, mortalityRecords);
          const revenue = getBatchRevenue(batch.id, sales);
          const batchExpenses = getBatchSpecificExpenses(batch.id, expenses);
          const profit = getBatchEstimatedProfit(batch, sales, expenses, mortalityRecords);

          return (
            <AppCard
              key={batch.id}
              onPress={() => navigation.navigate("BatchDetail", { batchId: batch.id })}
              style={styles.card}
            >
              <View style={styles.cardHeader}>
                <View style={styles.titleGroup}>
                  <Text style={styles.batchName}>{batch.name}</Text>
                  <Text style={styles.meta}>{PIG_BATCH_STATUS_LABELS[batch.status]} • {formatDisplayDate(batch.purchaseDate)}</Text>
                </View>
                <Text style={styles.status}>{currentQuantity} pigs</Text>
              </View>

              <View style={styles.metricGrid}>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Current</Text>
                  <Text style={styles.metricValue}>{currentQuantity} / {batch.initialQuantity}</Text>
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Initial Cost</Text>
                  <CurrencyText amount={getInitialPigCost(batch)} style={styles.metricValue} />
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Revenue</Text>
                  <CurrencyText amount={revenue} variant="positive" style={styles.metricValue} />
                </View>
                <View style={styles.metric}>
                  <Text style={styles.metricLabel}>Expenses</Text>
                  <CurrencyText amount={batchExpenses} variant="negative" style={styles.metricValue} />
                </View>
              </View>

              <View style={styles.profitRow}>
                <Text style={styles.metricLabel}>Estimated Profit</Text>
                <CurrencyText amount={profit} variant={profit >= 0 ? "positive" : "negative"} style={styles.profitValue} />
              </View>

              <View style={styles.actions}>
                <AppButton title="Edit" variant="secondary" onPress={() => navigation.navigate("BatchForm", { batchId: batch.id })} style={styles.actionButton} />
                <AppButton title="Delete" variant="danger" onPress={() => handleDelete(batch.id)} style={styles.actionButton} />
              </View>
            </AppCard>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
  },
  cardHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
  },
  titleGroup: {
    flex: 1,
    gap: 4,
  },
  batchName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  meta: {
    color: colors.mutedText,
    fontSize: 13,
  },
  status: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "900",
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metric: {
    minWidth: "47%",
    gap: 2,
  },
  metricLabel: {
    color: colors.mutedText,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  metricValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
  },
  profitRow: {
    alignItems: "center",
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 10,
  },
  profitValue: {
    fontSize: 16,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
});
