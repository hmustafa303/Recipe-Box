import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { COLORS, RADII, SPACING } from "../styles/colors";

export default function RecipeItem({ recipe, onEdit, onDelete, onView, onToggleFavorite, grid = false }) {
  const totalMinutes = (Number(recipe.preparation_time) || 0) + (Number(recipe.cooking_time) || 0);

  return (
    <View style={[styles.item, grid && styles.gridItem]}>
      <TouchableOpacity style={styles.summary} onPress={onView} accessibilityRole="button">
        <Text style={styles.name}>{recipe.recipe_name}</Text>
        <Text style={styles.meta}>
          {recipe.category || "Uncategorized"} • {Number(recipe.servings) || 1} servings • {totalMinutes} min
        </Text>
      </TouchableOpacity>
      <View style={[styles.actions, grid && styles.gridActions]}>
        <TouchableOpacity onPress={onToggleFavorite} style={styles.action} accessibilityLabel={recipe.favorite ? "Remove favorite" : "Add favorite"}>
          <Icon name={recipe.favorite ? "star" : "star-border"} size={22} color={COLORS.warning} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onEdit} style={styles.action} accessibilityLabel="Edit recipe">
          <Icon name="edit" size={18} color={COLORS.info} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} style={styles.action} accessibilityLabel="Delete recipe">
          <Icon name="delete" size={18} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: "row", alignItems: "center", backgroundColor: COLORS.surface, padding: 16, borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.md },
  gridItem: { flex: 1, minWidth: 0, flexDirection: "column", alignItems: "stretch", marginBottom: 0 },
  summary: { flex: 1 },
  name: { fontSize: 16, lineHeight: 22, fontWeight: "700", color: COLORS.textPrimary },
  meta: { fontSize: 12, lineHeight: 18, color: COLORS.textSecondary, marginTop: SPACING.xs },
  actions: { flexDirection: "row", alignItems: "center" },
  gridActions: { justifyContent: "flex-end", marginTop: SPACING.md, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.border },
  action: { marginLeft: SPACING.sm, padding: SPACING.xs, minWidth: 36, minHeight: 36, alignItems: "center", justifyContent: "center" },
});
