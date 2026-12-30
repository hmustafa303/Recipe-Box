import { doc, getDoc } from "firebase/firestore";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import AppButton from "../../components/AppButton";
import ScreenContainer from "../../components/ScreenContainer";
import ScreenState from "../../components/ScreenState";
import { useAuth } from "../../components/AuthProvider";
import { db } from "../../config/firebase";
import { COLORS, RADII, SPACING, TYPE } from "../../styles/colors";
import { useNotifications } from "../../components/NotificationProvider";

export default function RecipeDetailsScreen() {
  const router = useRouter();
  const { user, loading: authLoading, openAuth } = useAuth();
  const { showToast } = useNotifications();
  const { width } = useWindowDimensions();
  const { recipeId } = useLocalSearchParams();
  const [recipe, setRecipe] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      openAuth("signin");
      return;
    }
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
      if (active) {
        setLoadError(true);
        showToast("Could not load this recipe.", "error", "Recipe unavailable");
      }
    });
    return () => { active = false; };
  }, [authLoading, openAuth, recipeId, router, showToast, user]);

  if (authLoading) {
    return <ScreenContainer><ScreenState kind="loading" title="Loading recipe" message="Getting the details ready." /></ScreenContainer>;
  }
  if (!user) {
    return (
      <ScreenContainer>
        <ScreenState
          kind="empty"
          title="Sign in to view this recipe"
          message="Recipe details are private to the account that owns them."
          actionLabel="Sign in"
          onAction={() => openAuth("signin")}
        />
      </ScreenContainer>
    );
  }
  if (!recipe && !loadError) {
    return <ScreenContainer><ScreenState kind="loading" title="Loading recipe" message="Getting the details ready." /></ScreenContainer>;
  }
  if (loadError || recipe?.notFound || !recipe?.recipe_name) {
    return (
      <ScreenContainer>
        <ScreenState
          kind="error"
          title="Recipe unavailable"
          message="This recipe could not be found or loaded. Check your connection and try again."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const wide = width >= 760;
  const totalMinutes = (Number(recipe.preparation_time) || 0) + (Number(recipe.cooking_time) || 0);
  return (
    <ScreenContainer contentStyle={styles.screenContent}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.detailLayout, wide && styles.detailLayoutWide]}>
          <View style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View style={styles.categoryPill}><Text style={styles.categoryText}>{recipe.category || "Uncategorized"}</Text></View>
              {recipe.favorite ? (
                <View style={styles.favoritePill}><Icon name="star" size={15} color={COLORS.warning} /><Text style={styles.favoriteText}>Favorite</Text></View>
              ) : null}
            </View>
            <Text style={styles.title}>{recipe.recipe_name}</Text>
            {recipe.description ? <Text style={styles.description}>{recipe.description}</Text> : null}
            <View style={styles.quickStats}>
              <QuickStat icon="schedule" label="Total time" value={`${totalMinutes} min`} />
              <QuickStat icon="people-outline" label="Serves" value={String(Number(recipe.servings) || 1)} />
              <QuickStat icon="signal-cellular-alt" label="Difficulty" value={recipe.difficulty_level || "Not set"} />
            </View>
          </View>

          <View style={[styles.lowerLayout, wide && styles.lowerLayoutWide]}>
            <View style={[styles.infoCard, styles.ingredientsCard]}>
              <View style={styles.cardHeading}>
                <View style={styles.cardIcon}><Icon name="checklist" size={20} color={COLORS.secondary} /></View>
                <View><Text style={styles.cardTitle}>Ingredients</Text><Text style={styles.cardSubtitle}>Everything you will need</Text></View>
              </View>
              <View style={styles.ingredientsList}>
                {recipe.ingredients?.length ? recipe.ingredients.map((ingredient, index) => (
                  <View key={`${ingredient}-${index}`} style={styles.ingredientRow}>
                    <View style={styles.ingredientDot} />
                    <Text style={styles.ingredientText}>{ingredient}</Text>
                  </View>
                )) : <Text style={styles.mutedText}>No ingredients were added.</Text>}
              </View>
            </View>

            <View style={styles.infoCard}>
              <View style={styles.cardHeading}>
                <View style={styles.cardIcon}><Icon name="tune" size={19} color={COLORS.secondary} /></View>
                <View><Text style={styles.cardTitle}>Recipe details</Text><Text style={styles.cardSubtitle}>A few useful notes</Text></View>
              </View>
              <DetailRow label="Cuisine" value={recipe.cuisine || "Not set"} />
              <DetailRow label="Preparation" value={`${Number(recipe.preparation_time) || 0} min`} />
              <DetailRow label="Cooking" value={`${Number(recipe.cooking_time) || 0} min`} />
              <DetailRow label="Servings" value={String(Number(recipe.servings) || 1)} last />
            </View>
          </View>

          <View style={[styles.actions, !wide && styles.actionsStacked]}>
            <AppButton label="Back to recipes" icon="arrow-back" variant="outline" onPress={() => router.back()} style={styles.backButton} />
            <AppButton label="Edit recipe" icon="edit" onPress={() => router.push({ pathname: "/screens/RecipeFormScreen", params: { mode: "edit", recipeId } })} style={styles.editButton} />
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function QuickStat({ icon, label, value }) {
  return (
    <View style={styles.quickStat}>
      <Icon name={icon} size={17} color={COLORS.secondary} />
      <Text style={styles.quickStatLabel}>{label}</Text>
      <Text style={styles.quickStatValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function DetailRow({ label, value, last = false }) {
  return (
    <View style={[styles.detailRow, last && styles.detailRowLast]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContent: { paddingTop: SPACING.lg, paddingBottom: SPACING.lg },
  scrollContent: { alignItems: "center", paddingBottom: SPACING.xxl },
  detailLayout: { width: "100%", gap: SPACING.lg },
  detailLayoutWide: { maxWidth: 1060 },
  heroCard: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.lg, padding: SPACING.xl },
  heroTop: { flexDirection: "row", alignItems: "center", gap: SPACING.sm },
  categoryPill: { backgroundColor: COLORS.surfaceMuted, borderRadius: RADII.pill, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs },
  categoryText: { color: COLORS.secondary, fontSize: 12, fontWeight: "700" },
  favoritePill: { flexDirection: "row", alignItems: "center", gap: SPACING.xs, backgroundColor: "#FBF3DF", borderRadius: RADII.pill, paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs },
  favoriteText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: "700" },
  title: { color: COLORS.textPrimary, fontSize: TYPE.display, lineHeight: 39, fontWeight: "800", marginTop: SPACING.lg },
  description: { color: COLORS.textSecondary, fontSize: TYPE.body, lineHeight: 24, marginTop: SPACING.sm, maxWidth: 720 },
  quickStats: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.md, marginTop: SPACING.xl },
  quickStat: { minWidth: 130, flexGrow: 1, flexBasis: 130, backgroundColor: COLORS.background, borderRadius: RADII.md, padding: SPACING.md },
  quickStatLabel: { color: COLORS.textSecondary, fontSize: 11, marginTop: SPACING.xs },
  quickStatValue: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "700", marginTop: 2 },
  lowerLayout: { gap: SPACING.lg },
  lowerLayoutWide: { flexDirection: "row", alignItems: "stretch" },
  infoCard: { flex: 1, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.lg, padding: SPACING.xl },
  ingredientsCard: { flex: 1.2 },
  cardHeading: { flexDirection: "row", alignItems: "center", gap: SPACING.md, marginBottom: SPACING.lg },
  cardIcon: { width: 40, height: 40, borderRadius: RADII.sm, backgroundColor: COLORS.surfaceMuted, alignItems: "center", justifyContent: "center" },
  cardTitle: { color: COLORS.textPrimary, fontSize: TYPE.subtitle, fontWeight: "800" },
  cardSubtitle: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  ingredientsList: { gap: SPACING.md },
  ingredientRow: { flexDirection: "row", alignItems: "flex-start", gap: SPACING.md },
  ingredientDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accent, marginTop: 7 },
  ingredientText: { flex: 1, color: COLORS.textPrimary, fontSize: 14, lineHeight: 22 },
  mutedText: { color: COLORS.textSecondary, fontSize: 14 },
  detailRow: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: SPACING.md },
  detailRowLast: { borderBottomWidth: 0 },
  detailLabel: { color: COLORS.textSecondary, fontSize: 14 },
  detailValue: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "700", textAlign: "right", flexShrink: 1 },
  actions: { flexDirection: "row", justifyContent: "space-between", gap: SPACING.md, marginTop: SPACING.xs },
  actionsStacked: { flexDirection: "column-reverse" },
  backButton: { minWidth: 160 },
  editButton: { minWidth: 150 },
});
