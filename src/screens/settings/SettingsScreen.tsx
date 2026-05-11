import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "../../components/AppButton";
import { AppCard } from "../../components/AppCard";
import { AppInput } from "../../components/AppInput";
import { Screen } from "../../components/Screen";
import { showConfirmDialog } from "../../components/ConfirmDialog";
import { colors } from "../../constants/colors";
import { useAppData } from "../../context/AppDataContext";

export function SettingsScreen() {
  const { exportData, importData, clearData, loadSampleData } = useAppData();
  const [backupJson, setBackupJson] = useState("");

  const handleCopyBackup = async () => {
    try {
      const json = await exportData();
      await Clipboard.setStringAsync(json);
      setBackupJson(json);
      Alert.alert("Backup copied", "The current backup JSON was copied to your clipboard.");
    } catch {
      Alert.alert("Export failed", "The backup JSON could not be created.");
    }
  };

  const handlePasteBackup = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      setBackupJson(text);
    } catch {
      Alert.alert("Paste failed", "Could not read from clipboard.");
    }
  };

  const handleRestore = async () => {
    try {
      await importData(backupJson);
      Alert.alert("Restore complete", "Your backup data has been restored.");
    } catch {
      Alert.alert("Invalid import JSON", "Please paste a valid backup JSON object and try again.");
    }
  };

  const handleClear = () => {
    showConfirmDialog({
      title: "Clear all data?",
      message:
        "This removes all local piggery records and leaves the app in a blank-slate state. This action cannot be undone.",
      confirmText: "Clear Data",
      onConfirm: () => clearData().then(() => setBackupJson("")).catch(() => Alert.alert("Clear failed", "Please try again.")),
    });
  };

  const handleLoadSample = () => {
    showConfirmDialog({
      title: "Load sample data?",
      message: "This replaces current local records with sample piggery data for testing.",
      confirmText: "Load Sample",
      destructive: false,
      onConfirm: () => loadSampleData().catch(() => Alert.alert("Sample data failed", "Please try again.")),
    });
  };

  return (
    <Screen>
      <AppCard style={styles.card}>
        <Text style={styles.appName}>Piggery Tracker MVP</Text>
        <Text style={styles.meta}>Currency: Philippine Peso (₱)</Text>
        <Text style={styles.meta}>Storage: Local device AsyncStorage</Text>
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Data management</Text>
        <Text style={styles.description}>
          Sample data is loaded automatically only on the first launch. Clearing data here gives you a blank slate for a new-user view.
        </Text>
        <View style={styles.buttonStack}>
          <AppButton title="Load Sample Data" variant="secondary" onPress={handleLoadSample} />
          <AppButton title="Copy Backup JSON" onPress={handleCopyBackup} />
          <AppButton title="Paste Backup JSON" variant="secondary" onPress={handlePasteBackup} />
          <AppButton title="Restore from Backup JSON" variant="secondary" onPress={handleRestore} disabled={!backupJson.trim()} />
          <AppButton title="Clear All Data / Blank Slate" variant="danger" onPress={handleClear} />
        </View>
      </AppCard>

      <AppInput
        label="Backup JSON"
        multiline
        value={backupJson}
        onChangeText={setBackupJson}
        placeholder="Paste backup JSON here to restore data."
        style={styles.backupInput}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
  },
  appName: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
  },
  meta: {
    color: colors.mutedText,
    fontSize: 14,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  description: {
    color: colors.mutedText,
    fontSize: 14,
    lineHeight: 20,
  },
  buttonStack: {
    gap: 8,
  },
  backupInput: {
    minHeight: 180,
    fontSize: 13,
  },
});
