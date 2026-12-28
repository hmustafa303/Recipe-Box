import { doc, getDoc } from "firebase/firestore";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";
import { db } from "../../config/firebase";

export default function RecipeDetailsScreen() {
  const router = useRouter();
  const { recipeId } = useLocalSearchParams();
  const [recipe, setRecipe] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchRecipe = async () => {
      if (!recipeId) {
        setRecipe({ notFound: true });
        return;
      }
      const docSnap = await getDoc(doc(db, "recipes", recipeId));
      if (active) setRecipe(docSnap.exists() ? docSnap.data() : { notFound: true });
    };

    fetchRecipe().catch((error) => {
      console.error("Unable to load recipe", error);
      if (active) setRecipe({ loadError: true });
    });
    return () => { active = false; };
  }, [recipeId]);

  if (!recipe) return <Text style={styles.message}>Loading...</Text>;
  if (recipe.loadError || recipe.notFound || !recipe.recipe_name) {
    return <Text style={styles.message}>Recipe not found or unavailable.</Text>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{recipe.recipe_name}</Text>
      <Text style={styles.subtitle}>{recipe.category || "Uncategorized"}</Text>
      <Text style={styles.section}>Description</Text>
      <Text>{recipe.description || "-"}</Text>
      <Text style={styles.section}>Ingredients</Text>
      {recipe.ingredients?.map((ingredient, index) => (
        <Text key={`${ingredient}-${index}`}>• {ingredient}</Text>
      ))}
      <Text style={styles.section}>Details</Text>
      <Text>Cuisine: {recipe.cuisine || "-"}</Text>
      <Text>Difficulty: {recipe.difficulty_level || "-"}</Text>
      <Text>Favorite: {recipe.favorite ? "Yes" : "No"}</Text>
      <Text>Prep Time: {Number(recipe.preparation_time) || 0} min</Text>
      <Text>Cook Time: {Number(recipe.cooking_time) || 0} min</Text>
      <Text>Servings: {Number(recipe.servings) || 1}</Text>

      <TouchableOpacity
        style={styles.editBtn}
        onPress={() => router.push({ pathname: "/screens/RecipeFormScreen", params: { mode: "edit", recipeId } })}
      >
        <Text style={styles.editBtnText}>Edit Recipe</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F7F9FC" },
  message: { textAlign: "center", marginTop: 50 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 4 },
  subtitle: { fontSize: 14, color: "#636E72", marginBottom: 20 },
  section: { fontSize: 16, fontWeight: "600", marginTop: 16, marginBottom: 4 },
  editBtn: { marginTop: 20, backgroundColor: "#FF6B6B", padding: 14, borderRadius: 12, alignItems: "center" },
  editBtnText: { color: "#fff" },
});
