import { useRouter } from "expo-router";
import { collection, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Alert, FlatList, Platform, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import AppTextField from "../components/AppTextField";
import Header from "../components/Header.jsx";
import RecipeItem from "../components/RecipeItem";
import ScreenContainer from "../components/ScreenContainer";
import ScreenState from "../components/ScreenState";
import { db } from "../config/firebase";
import { COLORS, SPACING } from "../styles/colors";

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const columnCount = width >= 1100 ? 3 : width >= 700 ? 2 : 1;

  useEffect(() => {
    setLoading(true);
    setLoadError(false);
    const unsubscribe = onSnapshot(collection(db, "recipes"), (snapshot) => {
      const data = snapshot.docs.map((recipeDoc) => ({ id: recipeDoc.id, ...recipeDoc.data() }));
      setRecipes(data.sort((a, b) => getTimestamp(b.created_at) - getTimestamp(a.created_at)));
      setLoading(false);
    }, (error) => {
      console.error("Unable to load recipes", error);
      setLoadError(true);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [retryCount]);

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "recipes", id));
    } catch (error) {
      console.error("Unable to delete recipe", error);
      Alert.alert("Delete failed", "Could not delete this recipe.");
    }
  };

  const confirmDelete = (recipe) => {
    const removeRecipe = () => handleDelete(recipe.id);
    if (Platform.OS === "web") {
      if (globalThis.confirm(`Delete "${recipe.recipe_name}"? This cannot be undone.`)) removeRecipe();
      return;
    }
    Alert.alert("Delete recipe?", `Delete "${recipe.recipe_name}"? This cannot be undone.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: removeRecipe },
    ]);
  };

  const toggleFavorite = async (recipe) => {
    try {
      await updateDoc(doc(db, "recipes", recipe.id), { favorite: !recipe.favorite });
    } catch (error) {
      console.error("Unable to update favorite", error);
      Alert.alert("Update failed", "Could not update this favorite.");
    }
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filtered = recipes.filter((recipe) => {
    const searchableText = [
      recipe.recipe_name,
      recipe.description,
      recipe.category,
      ...(Array.isArray(recipe.ingredients) ? recipe.ingredients : []),
    ].join(" ").toLowerCase();
    return searchableText.includes(normalizedSearch);
  });

  return (
    <ScreenContainer>
      <Header recipeCount={recipes.length} />

      <View style={[styles.toolbar, width < 560 && styles.toolbarStacked]}>
        <AppTextField
          icon="search"
          value={search}
          onChangeText={setSearch}
          placeholder="Search recipes, ingredients, categories..."
          autoCapitalize="none"
          style={styles.search}
          returnKeyType="search"
        />
        <AppButton
          label="Add recipe"
          icon="add"
          onPress={() => router.push("/screens/RecipeFormScreen?mode=add")}
          style={width < 560 ? styles.addButtonStacked : styles.addButton}
        />
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Your collection</Text>
          <Text style={styles.sectionSubtitle}>
            {loading ? "Looking for your recipes..." : `${filtered.length} ${filtered.length === 1 ? "recipe" : "recipes"}${normalizedSearch ? " found" : ""}`}
          </Text>
        </View>
        <View style={styles.sectionIcon}>
          <Icon name="restaurant" size={19} color={COLORS.secondary} />
        </View>
      </View>

      {loading ? (
        <ScreenState kind="loading" title="Loading your recipes" message="Your collection will be ready in a moment." />
      ) : loadError ? (
        <ScreenState
          kind="error"
          title="Recipes could not be loaded"
          message="Check your connection and Firebase settings, then try again."
          actionLabel="Try again"
          onAction={() => setRetryCount((count) => count + 1)}
        />
      ) : recipes.length === 0 ? (
        <ScreenState
          title="Your recipe box is empty"
          message="Add a recipe you love and it will be saved here."
          actionLabel="Add your first recipe"
          onAction={() => router.push("/screens/RecipeFormScreen?mode=add")}
        />
      ) : filtered.length === 0 ? (
        <ScreenState
          title="No matching recipes"
          message="Try another name, ingredient, or category."
          icon="search-off"
          actionLabel="Clear search"
          onAction={() => setSearch("")}
        />
      ) : (
        <FlatList
          key={columnCount}
          data={filtered}
          numColumns={columnCount}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={columnCount > 1 ? styles.gridRow : undefined}
          renderItem={({ item }) => (
            <RecipeItem
              recipe={item}
              grid={columnCount > 1}
              onEdit={() => router.push({ pathname: "/screens/RecipeFormScreen", params: { mode: "edit", recipeId: item.id } })}
              onDelete={() => confirmDelete(item)}
              onView={() => router.push({ pathname: "/screens/RecipeDetailsScreen", params: { recipeId: item.id } })}
              onToggleFavorite={() => toggleFavorite(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ScreenContainer>
  );
}

function getTimestamp(value) {
  if (value && typeof value.toMillis === "function") return value.toMillis();
  if (typeof value === "string") return Date.parse(value) || 0;
  if (value instanceof Date) return value.getTime();
  return 0;
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: "row", alignItems: "flex-end", gap: SPACING.md, marginBottom: SPACING.xl },
  toolbarStacked: { flexDirection: "column", alignItems: "stretch" },
  search: { flex: 1 },
  addButton: { minWidth: 150 },
  addButtonStacked: { width: "100%" },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: SPACING.md },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: "800" },
  sectionSubtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 3 },
  sectionIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center" },
  listContent: { paddingBottom: SPACING.xxl },
  gridRow: { gap: SPACING.md, marginBottom: SPACING.md },
});
