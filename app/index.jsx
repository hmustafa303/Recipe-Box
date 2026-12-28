import { useRouter } from "expo-router";
import { collection, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, Platform, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import Header from "../components/Header";
import RecipeItem from "../components/RecipeItem";
import { db } from "../config/firebase";
import { COLORS } from "../styles/colors";

export default function HomeScreen() {
  const router = useRouter();
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");

  // Fetch recipes from Firestore
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "recipes"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setRecipes(data.sort((a, b) => getTimestamp(b.created_at) - getTimestamp(a.created_at)));
    }, (error) => {
      console.error("Unable to load recipes", error);
      Alert.alert("Load failed", "Could not load recipes. Check your connection and Firestore rules.");
    });
    return () => unsubscribe();
  }, []);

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
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header recipeCount={recipes.length} />

      <View style={styles.searchContainer}>
        <Icon name="search" size={22} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search recipes..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => router.push("/screens/RecipeFormScreen?mode=add")}
      >
        <Text style={styles.addBtnText}>+ Add New Recipe</Text>
      </TouchableOpacity>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RecipeItem
            recipe={item}
            onEdit={() => router.push({ pathname: "/screens/RecipeFormScreen", params: { mode: "edit", recipeId: item.id } })}
            onDelete={() => confirmDelete(item)}
            onView={() => router.push({ pathname: "/screens/RecipeDetailsScreen", params: { recipeId: item.id } })}
            onToggleFavorite={() => toggleFavorite(item)}
          />
        )}
        contentContainerStyle={{ padding: 20 }}
      />
    </SafeAreaView>
  );
}

function getTimestamp(value) {
  if (value && typeof value.toMillis === "function") return value.toMillis();
  if (typeof value === "string") return Date.parse(value) || 0;
  if (value instanceof Date) return value.getTime();
  return 0;
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    margin: 20,
    padding: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  searchInput: { flex: 1, marginLeft: 8 },
  addBtn: {
    backgroundColor: COLORS.primary,
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",
  },
  addBtnText: { color: COLORS.surface, fontWeight: "600", fontSize: 16 },
});
