import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../../components/AppButton";
import { AppCard } from "../../components/AppCard";
import { CurrencyText } from "../../components/CurrencyText";
import { EmptyState } from "../../components/EmptyState";
import { Screen } from "../../components/Screen";
import { showConfirmDialog } from "../../components/ConfirmDialog";
import { SALE_PRICING_MODE_LABELS } from "../../constants/categories";
import { colors } from "../../constants/colors";
import { useAppData } from "../../context/AppDataContext";
import { SalesListScreenProps } from "../../navigation/types";
import { formatDisplayDate } from "../../utils/dates";

export function SalesListScreen({ navigation }: SalesListScreenProps) {
  const { sales, pigBatches, deleteSale } = useAppData();
  const sortedSales = [...sales].sort((a, b) => b.saleDate.localeCompare(a.saleDate));
  const getBatchName = (batchId: string) => pigBatches.find((batch) => batch.id === batchId)?.name ?? "Unknown batch";

  const handleDelete = (id: string) => {
    showConfirmDialog({
      title: "Delete sale?",
      message: "This action cannot be undone.",
      onConfirm: () => deleteSale(id).catch(() => Alert.alert("Delete failed", "Please try again.")),
    });
  };

  return (
    <Screen>
      <AppButton title="Add Sale" onPress={() => navigation.navigate("SaleForm")} />
      {sortedSales.length === 0 ? (
        <EmptyState
          title="No sales recorded."
          message="Record pig sales to track revenue and profit."
          actionLabel="Add Sale"
          onAction={() => navigation.navigate("SaleForm")}
        />
      ) : (
        sortedSales.map((sale) => (
          <AppCard key={sale.id} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.main}>
                <Text style={styles.title}>{getBatchName(sale.batchId)}</Text>
                <Text style={styles.meta}>
                  {sale.quantitySold} pigs • {SALE_PRICING_MODE_LABELS[sale.pricingMode]} • {formatDisplayDate(sale.saleDate)}
                </Text>
                {sale.buyerName ? <Text style={styles.meta}>Buyer: {sale.buyerName}</Text> : null}
              </View>
              <CurrencyText amount={sale.totalRevenue} variant="positive" style={styles.amount} />
            </View>
            <View style={styles.actions}>
              <AppButton title="Edit" variant="secondary" onPress={() => navigation.navigate("SaleForm", { saleId: sale.id })} style={styles.actionButton} />
              <AppButton title="Delete" variant="danger" onPress={() => handleDelete(sale.id)} style={styles.actionButton} />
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
  amount: {
    fontSize: 15,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
});
