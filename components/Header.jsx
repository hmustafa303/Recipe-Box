import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { COLORS, RADII, SPACING, TYPE } from "../styles/colors";

export default function Header({ recipeCount = 0 }) {
  const { width } = useWindowDimensions();
  const wide = width >= 700;

  return (
    <View style={[styles.header, wide && styles.headerWide]}>
      <View style={styles.heroCopy}>
        <View style={styles.brandRow}>
          <View style={styles.brandIcon}>
            <Icon name="restaurant-menu" size={25} color={COLORS.surface} />
          </View>
          <Text style={styles.eyebrow}>YOUR PERSONAL COOKBOOK</Text>
        </View>
        <Text style={styles.title}>Recipe Box</Text>
        <Text style={styles.subtitle}>Keep the recipes you love, all in one place.</Text>
      </View>
      <View style={styles.countCard}>
        <Icon name="menu-book" size={23} color={COLORS.primary} />
        <View>
          <Text style={styles.count}>{recipeCount}</Text>
          <Text style={styles.countLabel}>{recipeCount === 1 ? "recipe saved" : "recipes saved"}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: COLORS.primary, borderRadius: RADII.lg, padding: SPACING.xl, marginTop: SPACING.lg, marginBottom: SPACING.xl, gap: SPACING.xl },
  headerWide: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: SPACING.xxl },
  heroCopy: { flex: 1 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: SPACING.sm },
  brandIcon: { width: 40, height: 40, borderRadius: RADII.sm, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" },
  eyebrow: { color: "rgba(255,255,255,0.76)", fontSize: 11, fontWeight: "800", letterSpacing: 1.1 },
  title: { color: COLORS.surface, fontSize: TYPE.display, fontWeight: "800", marginTop: SPACING.md },
  subtitle: { color: "rgba(255,255,255,0.86)", fontSize: TYPE.body, marginTop: SPACING.xs },
  countCard: { flexDirection: "row", alignItems: "center", gap: SPACING.md, padding: SPACING.lg, borderRadius: RADII.md, backgroundColor: COLORS.surface, alignSelf: "flex-start", minWidth: 150 },
  count: { color: COLORS.textPrimary, fontSize: 22, fontWeight: "800" },
  countLabel: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
});
