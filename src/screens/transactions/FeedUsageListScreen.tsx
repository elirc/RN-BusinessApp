import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../../components/AppButton";
import { AppCard } from "../../components/AppCard";
import { EmptyState } from "../../components/EmptyState";
import { Screen } from "../../components/Screen";
import { showConfirmDialog } from "../../components/ConfirmDialog";
import { colors } from "../../constants/colors";
import { useAppData } from "../../context/AppDataContext";
import { FeedUsageListScreenProps } from "../../navigation/types";
import { formatDisplayDate } from "../../utils/dates";

export function FeedUsageListScreen({ navigation }: FeedUsageListScreenProps) {
  const { pigBatches, feedUsages, deleteFeedUsage } = useAppData();
  const sortedUsages = [...feedUsages].sort((a, b) => b.usageDate.localeCompare(a.usageDate));
  const getBatchName = (batchId: string) => pigBatches.find((batch) => batch.id === batchId)?.name ?? "Unknown batch";

  const handleDelete = (id: string) => {
    showConfirmDialog({
      title: "Delete feed usage?",
      message: "This action cannot be undone.",
      onConfirm: () => deleteFeedUsage(id).catch(() => Alert.alert("Delete failed", "Please try again.")),
    });
  };

  return (
    <Screen>
      <AppButton title="Add Feed Usage" onPress={() => navigation.navigate("FeedUsageForm")} />
      {sortedUsages.length === 0 ? (
        <EmptyState
          title="No feed usage recorded."
          message="Record feed usage to see inventory and batch activity."
          actionLabel="Add Feed Usage"
          onAction={() => navigation.navigate("FeedUsageForm")}
        />
      ) : (
        sortedUsages.map((usage) => (
          <AppCard key={usage.id} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.main}>
                <Text style={styles.title}>{usage.feedType}</Text>
                <Text style={styles.meta}>{getBatchName(usage.batchId)}</Text>
                <Text style={styles.meta}>{formatDisplayDate(usage.usageDate)}</Text>
                {usage.notes ? <Text style={styles.notes}>{usage.notes}</Text> : null}
              </View>
              <Text style={styles.quantity}>{usage.quantityUsed} {usage.unit}</Text>
            </View>
            <View style={styles.actions}>
              <AppButton title="Edit" variant="secondary" onPress={() => navigation.navigate("FeedUsageForm", { feedUsageId: usage.id })} style={styles.actionButton} />
              <AppButton title="Delete" variant="danger" onPress={() => handleDelete(usage.id)} style={styles.actionButton} />
            </View>
          </AppCard>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
  },
  row: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  main: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
  },
  meta: {
    color: colors.mutedText,
    fontSize: 13,
  },
  notes: {
    color: colors.text,
    fontSize: 13,
  },
  quantity: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "900",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
});
