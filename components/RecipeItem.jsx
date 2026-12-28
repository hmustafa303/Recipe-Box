import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { COLORS } from "../styles/colors";

export default function RecipeItem({ recipe, onEdit, onDelete, onView, onToggleFavorite }) {
  const totalMinutes = (Number(recipe.preparation_time) || 0) + (Number(recipe.cooking_time) || 0);

  return (
    <View style={styles.item}>
      <TouchableOpacity style={styles.summary} onPress={onView} accessibilityRole="button">
        <Text style={styles.name}>{recipe.recipe_name}</Text>
        <Text style={styles.meta}>
          {recipe.category || "Uncategorized"} • {Number(recipe.servings) || 1} servings • {totalMinutes} min
        </Text>
      </TouchableOpacity>
      <View style={styles.actions}>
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
  item: { flexDirection: "row", alignItems: "center", backgroundColor: COLORS.surface, padding: 15, borderRadius: 12, marginBottom: 8 },
  summary: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600", color: COLORS.textPrimary },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  actions: { flexDirection: "row", alignItems: "center" },
  action: { marginLeft: 8, padding: 3 },
});
