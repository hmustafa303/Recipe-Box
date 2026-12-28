import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { COLORS, RADII, SPACING } from "../styles/colors";

const THUMB_TONES = ["#F9E5DB", "#F6E0E8", "#E9EDDE", "#F6EBD5"];
const THUMB_ICONS = ["local-dining", "bakery-dining", "ramen-dining", "cake"];

export default function RecipeItem({ recipe, onEdit, onDelete, onView, onToggleFavorite, grid = false }) {
  const totalMinutes = (Number(recipe.preparation_time) || 0) + (Number(recipe.cooking_time) || 0);
  const toneIndex = Math.abs((recipe.recipe_name || "").length) % THUMB_TONES.length;
  return (
    <Pressable style={({ pressed }) => [styles.item, grid && styles.gridItem, pressed && styles.pressed]} onPress={onView} accessibilityRole="button" accessibilityLabel={`View ${recipe.recipe_name}`}>
      <View style={[styles.thumbnail, { backgroundColor: THUMB_TONES[toneIndex] }, grid && styles.gridThumbnail]}><Icon name={THUMB_ICONS[toneIndex]} size={grid ? 34 : 25} color={COLORS.primary} /></View>
      <View style={styles.summary}>
        <Text style={styles.name} numberOfLines={2}>{recipe.recipe_name}</Text>
        <Text style={styles.meta} numberOfLines={1}>{(recipe.category || "SOMETHING LOVELY").toUpperCase()}  ·  {totalMinutes} MIN</Text>
        <View style={styles.bottomLine}><View style={styles.serving}><Icon name="people-outline" size={13} color={COLORS.secondary} /><Text style={styles.servingText}>{Number(recipe.servings) || 1} servings</Text></View><View style={styles.actions}>
          <Pressable onPress={(event) => { event.stopPropagation(); onToggleFavorite(); }} style={styles.action} accessibilityRole="button" accessibilityLabel={recipe.favorite ? "Remove favorite" : "Add favorite"}><Icon name={recipe.favorite ? "favorite" : "favorite-border"} size={19} color={COLORS.primary} /></Pressable>
          <Pressable onPress={(event) => { event.stopPropagation(); onEdit(); }} style={styles.action} accessibilityRole="button" accessibilityLabel="Edit recipe"><Icon name="edit" size={17} color={COLORS.textSecondary} /></Pressable>
          <Pressable onPress={(event) => { event.stopPropagation(); onDelete(); }} style={styles.action} accessibilityRole="button" accessibilityLabel="Delete recipe"><Icon name="delete-outline" size={18} color={COLORS.error} /></Pressable>
        </View></View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { minHeight: 96, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: COLORS.surface, padding: 10, borderRadius: RADII.lg, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.md },
  pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] }, gridItem: { flex: 1, minWidth: 0, flexDirection: "column", alignItems: "stretch", marginBottom: 0 },
  thumbnail: { width: 70, height: 70, borderRadius: 14, alignItems: "center", justifyContent: "center" }, gridThumbnail: { width: "100%", height: 112, borderRadius: 13 },
  summary: { flex: 1, minWidth: 0, alignSelf: "stretch", justifyContent: "center" }, name: { color: COLORS.berry, fontSize: 14, lineHeight: 19, fontWeight: "800" }, meta: { color: COLORS.textSecondary, fontSize: 9, lineHeight: 14, letterSpacing: 0.45, fontWeight: "700", marginTop: 5 },
  bottomLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 5, gap: 4 }, serving: { flexDirection: "row", alignItems: "center", gap: 3, flexShrink: 1 }, servingText: { color: COLORS.textSecondary, fontSize: 9 }, actions: { flexDirection: "row", alignItems: "center", flexShrink: 0 }, action: { minWidth: 36, minHeight: 40, alignItems: "center", justifyContent: "center" },
});
