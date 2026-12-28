import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { COLORS, SPACING, TYPE } from "../styles/colors";
import AppButton from "./AppButton";

export default function ScreenState({
  kind = "empty",
  title,
  message,
  actionLabel,
  onAction,
  icon,
}) {
  const isLoading = kind === "loading";
  const isError = kind === "error";

  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        {isLoading ? (
          <ActivityIndicator color={COLORS.primary} size="large" />
        ) : (
          <Icon name={icon || (isError ? "cloud-off" : "restaurant-menu")} size={30} color={isError ? COLORS.error : COLORS.secondary} />
        )}
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? <AppButton label={actionLabel} onPress={onAction} variant="secondary" style={styles.action} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 220, alignItems: "center", justifyContent: "center", padding: SPACING.xl },
  iconWrap: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.surfaceMuted, marginBottom: SPACING.lg },
  title: { color: COLORS.textPrimary, fontSize: TYPE.subtitle, fontWeight: "700", textAlign: "center" },
  message: { maxWidth: 420, color: COLORS.textSecondary, fontSize: TYPE.body, textAlign: "center", lineHeight: 23, marginTop: SPACING.sm },
  action: { marginTop: SPACING.lg },
});
