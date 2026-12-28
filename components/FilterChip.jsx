import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { COLORS, RADII, SPACING } from "../styles/colors";

export default function FilterChip({ label, selected = false, icon, onPress, accessibilityLabel }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}
    >
      {icon ? <Icon name={icon} size={15} color={selected ? COLORS.surface : COLORS.textSecondary} /> : null}
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 42,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xs,
  },
  selected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  label: { color: COLORS.textSecondary, fontSize: 12, fontWeight: "700" },
  selectedLabel: { color: COLORS.surface },
});
