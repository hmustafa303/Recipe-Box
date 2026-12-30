import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { COLORS, RADII, SPACING } from "../styles/colors";

export default function AppTextField({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  error,
  multiline = false,
  keyboardType = "default",
  autoCapitalize = "sentences",
  style,
  inputStyle,
  ...inputProps
}) {
  return (
    <View style={[styles.group, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputShell, multiline && styles.multilineShell, error && styles.inputError]}>
        {icon ? <Icon name={icon} size={19} color={COLORS.textSecondary} style={styles.icon} /> : null}
        <TextInput
          accessibilityLabel={label || placeholder}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textSecondary}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
          style={[styles.input, multiline && styles.multilineInput, inputStyle]}
          {...inputProps}
        />
      </View>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: SPACING.sm },
  label: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "700" },
  inputShell: {
    minHeight: 50,
    paddingHorizontal: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADII.lg,
  },
  multilineShell: { alignItems: "flex-start", paddingTop: SPACING.md },
  inputError: { borderColor: COLORS.error },
  icon: { marginRight: SPACING.sm },
  input: { flex: 1, minWidth: 0, paddingVertical: SPACING.md, color: COLORS.textPrimary, fontSize: Platform.OS === "ios" ? 16 : 15, outlineStyle: "none" },
  multilineInput: { minHeight: 96, paddingTop: 0 },
  error: { color: COLORS.error, fontSize: 12 },
});
