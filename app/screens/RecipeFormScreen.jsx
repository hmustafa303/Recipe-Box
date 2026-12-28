import { useLocalSearchParams, useRouter } from "expo-router";
import { addDoc, collection, doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import AppButton from "../../components/AppButton";
import AppTextField from "../../components/AppTextField";
import ScreenContainer from "../../components/ScreenContainer";
import ScreenState from "../../components/ScreenState";
import { db } from "../../config/firebase";
import { COLORS, RADII, SPACING, TYPE } from "../../styles/colors";

const EMPTY_FORM = {
  recipe_name: "",
  description: "",
  ingredients: "",
  favorite: false,
  category: "",
  cuisine: "",
  difficulty_level: "",
  preparation_time: "",
  cooking_time: "",
  servings: "",
};

export default function RecipeFormScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { mode, recipeId } = useLocalSearchParams();
  const isEditing = mode === "edit";
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loadingRecipe, setLoadingRecipe] = useState(isEditing);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditing || !recipeId) return;
    let active = true;
    setLoadingRecipe(true);
    setLoadError(false);

    const fetchRecipe = async () => {
      const docSnap = await getDoc(doc(db, "recipes", recipeId));
      if (!active) return;
      if (!docSnap.exists()) {
        setLoadError(true);
        setLoadingRecipe(false);
        return;
      }
      const data = docSnap.data();
      setForm({
        ...EMPTY_FORM,
        recipe_name: data.recipe_name || "",
        description: data.description || "",
        ingredients: Array.isArray(data.ingredients) ? data.ingredients.join(", ") : "",
        favorite: Boolean(data.favorite),
        category: data.category || "",
        cuisine: data.cuisine || "",
        difficulty_level: data.difficulty_level || "",
        preparation_time: data.preparation_time?.toString() || "",
        cooking_time: data.cooking_time?.toString() || "",
        servings: data.servings?.toString() || "",
      });
      setLoadingRecipe(false);
    };

    fetchRecipe().catch((error) => {
      console.error("Unable to load recipe for editing", error);
      if (active) {
        setLoadError(true);
        setLoadingRecipe(false);
      }
    });
    return () => { active = false; };
  }, [isEditing, recipeId]);

  const handleChange = (key, value) => {
    const nextValue = ["preparation_time", "cooking_time", "servings"].includes(key)
      ? value.replace(/[^0-9]/g, "")
      : value;
    setForm((current) => ({ ...current, [key]: nextValue }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSave = async () => {
    const ingredients = form.ingredients.split(",").map((item) => item.trim()).filter(Boolean);
    const nextErrors = {};
    if (!form.recipe_name.trim()) nextErrors.recipe_name = "Enter a recipe name.";
    if (ingredients.length === 0) nextErrors.ingredients = "Add at least one ingredient.";
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      recipe_name: form.recipe_name.trim(),
      description: form.description.trim(),
      ingredients,
      favorite: form.favorite,
      category: form.category.trim(),
      cuisine: form.cuisine.trim(),
      difficulty_level: form.difficulty_level.trim(),
      preparation_time: Number(form.preparation_time) || 0,
      cooking_time: Number(form.cooking_time) || 0,
      servings: Number(form.servings) || 1,
      updated_at: serverTimestamp(),
    };

    setSaving(true);
    try {
      if (isEditing) {
        await updateDoc(doc(db, "recipes", recipeId), payload);
      } else {
        await addDoc(collection(db, "recipes"), { ...payload, created_at: serverTimestamp() });
      }
      router.back();
    } catch (error) {
      console.error("Unable to save recipe", error);
      Alert.alert("Save failed", "Could not save this recipe. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingRecipe) {
    return (
      <ScreenContainer>
        <ScreenState kind="loading" title="Loading recipe" message="Getting the recipe ready to edit." />
      </ScreenContainer>
    );
  }

  if (loadError) {
    return (
      <ScreenContainer>
        <ScreenState
          kind="error"
          title="Recipe unavailable"
          message="This recipe could not be loaded. It may have been removed or your connection may be unavailable."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const wide = width >= 720;
  return (
    <ScreenContainer contentStyle={styles.screenContent}>
      <KeyboardAvoidingView style={styles.keyboardArea} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[styles.formCard, wide && styles.formCardWide]}>
            <View style={styles.formHeader}>
              <View style={styles.headingCopy}>
                <Text style={styles.eyebrow}>{isEditing ? "UPDATE YOUR COLLECTION" : "ADD TO YOUR COLLECTION"}</Text>
                <Text style={styles.title}>{isEditing ? "Edit recipe" : "Add a recipe"}</Text>
                <Text style={styles.subtitle}>Save the details so it is easy to make again.</Text>
              </View>
              <TouchableOpacity onPress={() => router.back()} style={styles.closeButton} accessibilityRole="button" accessibilityLabel="Close recipe form">
                <Icon name="close" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.fields}>
              <AppTextField
                label="Recipe name *"
                placeholder="e.g. Sunday tomato pasta"
                value={form.recipe_name}
                onChangeText={(value) => handleChange("recipe_name", value)}
                error={errors.recipe_name}
                returnKeyType="next"
              />
              <AppTextField
                label="Description"
                placeholder="What makes this recipe special?"
                value={form.description}
                onChangeText={(value) => handleChange("description", value)}
                multiline
                style={styles.fieldGap}
              />
              <AppTextField
                label="Ingredients *"
                placeholder="Enter ingredients, separated by commas"
                value={form.ingredients}
                onChangeText={(value) => handleChange("ingredients", value)}
                error={errors.ingredients}
                multiline
                style={styles.fieldGap}
              />

              <View style={styles.favoriteRow}>
                <View style={styles.favoriteCopy}>
                  <View style={styles.favoriteIcon}><Icon name="star" size={17} color={COLORS.warning} /></View>
                  <View>
                    <Text style={styles.favoriteTitle}>Add to favorites</Text>
                    <Text style={styles.favoriteHint}>Keep this recipe easy to find.</Text>
                  </View>
                </View>
                <Switch
                  value={form.favorite}
                  onValueChange={(value) => handleChange("favorite", value)}
                  trackColor={{ false: COLORS.border, true: COLORS.secondary }}
                  thumbColor={COLORS.surface}
                  accessibilityLabel="Add recipe to favorites"
                />
              </View>

              <View style={[styles.fieldRow, !wide && styles.fieldColumn]}>
                <AppTextField label="Category" placeholder="Dinner, breakfast..." value={form.category} onChangeText={(value) => handleChange("category", value)} style={styles.rowField} />
                <AppTextField label="Cuisine" placeholder="Pakistani, Italian..." value={form.cuisine} onChangeText={(value) => handleChange("cuisine", value)} style={styles.rowField} />
              </View>
              <View style={[styles.fieldRow, !wide && styles.fieldColumn]}>
                <AppTextField label="Difficulty" placeholder="Easy, medium, hard" value={form.difficulty_level} onChangeText={(value) => handleChange("difficulty_level", value)} style={styles.rowField} />
                <AppTextField label="Preparation time (min)" placeholder="0" value={form.preparation_time} onChangeText={(value) => handleChange("preparation_time", value)} keyboardType="number-pad" style={styles.rowField} />
              </View>
              <View style={[styles.fieldRow, !wide && styles.fieldColumn]}>
                <AppTextField label="Cooking time (min)" placeholder="0" value={form.cooking_time} onChangeText={(value) => handleChange("cooking_time", value)} keyboardType="number-pad" style={styles.rowField} />
                <AppTextField label="Servings" placeholder="1" value={form.servings} onChangeText={(value) => handleChange("servings", value)} keyboardType="number-pad" style={styles.rowField} />
              </View>
            </View>

            <View style={[styles.actions, !wide && styles.actionsStacked]}>
              <AppButton label="Cancel" variant="outline" onPress={() => router.back()} style={styles.cancelButton} />
              <AppButton label={isEditing ? "Save changes" : "Save recipe"} icon="check" onPress={handleSave} loading={saving} style={styles.saveButton} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenContent: { paddingTop: SPACING.lg, paddingBottom: SPACING.lg },
  keyboardArea: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: "center", paddingBottom: SPACING.lg },
  formCard: { width: "100%", backgroundColor: COLORS.surface, padding: SPACING.lg, borderRadius: RADII.lg, borderWidth: 1, borderColor: COLORS.border },
  formCardWide: { maxWidth: 760, padding: SPACING.xxl },
  formHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: SPACING.xl },
  headingCopy: { flex: 1, paddingRight: SPACING.md },
  eyebrow: { color: COLORS.secondary, fontSize: 11, letterSpacing: 1.1, fontWeight: "800" },
  title: { color: COLORS.textPrimary, fontSize: TYPE.title, fontWeight: "800", marginTop: SPACING.sm },
  subtitle: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 21, marginTop: SPACING.xs },
  closeButton: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surfaceMuted, alignItems: "center", justifyContent: "center" },
  fields: { gap: SPACING.lg },
  fieldGap: { marginTop: SPACING.lg },
  favoriteRow: { minHeight: 70, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderBottomWidth: 1, borderColor: COLORS.border, paddingVertical: SPACING.md },
  favoriteCopy: { flexDirection: "row", alignItems: "center", gap: SPACING.md },
  favoriteIcon: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.surfaceMuted },
  favoriteTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "700" },
  favoriteHint: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  fieldRow: { flexDirection: "row", gap: SPACING.md },
  fieldColumn: { flexDirection: "column" },
  rowField: { flex: 1, minWidth: 0 },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: SPACING.xl, marginTop: SPACING.xl },
  actionsStacked: { flexDirection: "column-reverse" },
  cancelButton: { minWidth: 110 },
  saveButton: { minWidth: 160 },
});
