import { StyleSheet, Text } from "react-native";

import { AppCard } from "../../components/AppCard";
import { Screen } from "../../components/Screen";
import { colors } from "../../constants/colors";
import { TransactionsHomeScreenProps, TransactionsStackParamList } from "../../navigation/types";

type TransactionListRoute = Extract<
  keyof TransactionsStackParamList,
  "FeedPurchaseList" | "FeedUsageList" | "ExpenseList" | "SalesList" | "MortalityList"
>;

const transactionModules: Array<{
  title: string;
  description: string;
  route: TransactionListRoute;
}> = [
  {
    title: "Feed Purchases",
    description: "Record feed bought for inventory and cost tracking.",
    route: "FeedPurchaseList",
  },
  {
    title: "Feed Usage",
    description: "Assign feed consumption to pig batches.",
    route: "FeedUsageList",
  },
  {
    title: "Expenses",
    description: "Track medicine, labor, transport, utilities, and more.",
    route: "ExpenseList",
  },
  {
    title: "Sales",
    description: "Record sales by weight or fixed total price.",
    route: "SalesList",
  },
  {
    title: "Mortality / Loss",
    description: "Track pigs that died or were lost.",
    route: "MortalityList",
  },
];

export function TransactionsHomeScreen({ navigation }: TransactionsHomeScreenProps) {
  return (
    <Screen>
      {transactionModules.map((item) => (
        <AppCard key={item.route} onPress={() => navigation.navigate(item.route)} style={styles.card}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </AppCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 6,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  description: {
    color: colors.mutedText,
    fontSize: 14,
    lineHeight: 20,
  },
});
