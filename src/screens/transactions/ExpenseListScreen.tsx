import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../../components/AppButton";
import { AppCard } from "../../components/AppCard";
import { CurrencyText } from "../../components/CurrencyText";
import { EmptyState } from "../../components/EmptyState";
import { Screen } from "../../components/Screen";
import { showConfirmDialog } from "../../components/ConfirmDialog";
import { EXPENSE_CATEGORY_LABELS } from "../../constants/categories";
import { colors } from "../../constants/colors";
import { useAppData } from "../../context/AppDataContext";
import { ExpenseListScreenProps } from "../../navigation/types";
import { formatDisplayDate } from "../../utils/dates";

export function ExpenseListScreen({ navigation }: ExpenseListScreenProps) {
  const { expenses, pigBatches, deleteExpense } = useAppData();
  const sortedExpenses = [...expenses].sort((a, b) => b.expenseDate.localeCompare(a.expenseDate));
  const getBatchName = (batchId?: string) => (batchId ? pigBatches.find((batch) => batch.id === batchId)?.name ?? "Unknown batch" : "General");

  const handleDelete = (id: string) => {
    showConfirmDialog({
      title: "Delete expense?",
      message: "This action cannot be undone.",
      onConfirm: () => deleteExpense(id).catch(() => Alert.alert("Delete failed", "Please try again.")),
    });
  };

  return (
    <Screen>
      <AppButton title="Add Expense" onPress={() => navigation.navigate("ExpenseForm")} />
      {sortedExpenses.length === 0 ? (
        <EmptyState
          title="No expenses recorded."
          message="Add an expense to track your business costs."
          actionLabel="Add Expense"
          onAction={() => navigation.navigate("ExpenseForm")}
        />
      ) : (
        sortedExpenses.map((expense) => (
          <AppCard key={expense.id} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.main}>
                <Text style={styles.title}>{EXPENSE_CATEGORY_LABELS[expense.category]}</Text>
                <Text style={styles.meta}>{getBatchName(expense.batchId)} • {formatDisplayDate(expense.expenseDate)}</Text>
                {expense.notes ? <Text style={styles.notes}>{expense.notes}</Text> : null}
              </View>
              <CurrencyText amount={expense.amount} variant="negative" style={styles.amount} />
            </View>
            <View style={styles.actions}>
              <AppButton title="Edit" variant="secondary" onPress={() => navigation.navigate("ExpenseForm", { expenseId: expense.id })} style={styles.actionButton} />
              <AppButton title="Delete" variant="danger" onPress={() => handleDelete(expense.id)} style={styles.actionButton} />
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
