import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { COLORS, RADII, SPACING } from "../styles/colors";

const VARIANT_STYLES = {
  primary: { backgroundColor: COLORS.primary, color: COLORS.surface },
  secondary: { backgroundColor: COLORS.surfaceMuted, color: COLORS.textPrimary },
  outline: { backgroundColor: "transparent", color: COLORS.primary },
  danger: { backgroundColor: COLORS.error, color: COLORS.surface },
};

export default function AppButton({
  label,
  onPress,
  variant = "primary",
  icon,
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
}) {
  const selectedVariant = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const unavailable = disabled || loading;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: unavailable, busy: loading }}
      disabled={unavailable}
      onPress={onPress}
      style={[styles.button, { backgroundColor: selectedVariant.backgroundColor }, variant === "outline" && styles.outline, unavailable && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator color={selectedVariant.color} size="small" />
      ) : (
        <>
          {icon ? <Icon name={icon} size={19} color={selectedVariant.color} /> : null}
          <Text style={[styles.label, { color: selectedVariant.color }]}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.13,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  outline: { borderWidth: 1, borderColor: COLORS.border },
  disabled: { opacity: 0.58 },
  label: { fontSize: 15, fontWeight: "700" },
});
