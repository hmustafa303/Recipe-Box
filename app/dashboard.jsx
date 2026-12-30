import { useRouter } from "expo-router";
import { collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from "firebase/firestore";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import AppTextField from "../components/AppTextField";
import FilterChip from "../components/FilterChip";
import RecipeItem from "../components/RecipeItem";
import ScreenContainer from "../components/ScreenContainer";
import ScreenState from "../components/ScreenState";
import { useAuth } from "../components/AuthProvider";
import { db } from "../config/firebase";
import { COLORS } from "../styles/colors";
import { useNotifications } from "../components/NotificationProvider";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HomeScreen() {
  const router = useRouter();
  const { user, loading: authLoading, openAuth } = useAuth();
  const { showToast, confirm } = useNotifications();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState("recent");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const entrance = useRef(new Animated.Value(0)).current;
  const columnCount = width >= 1100 ? 3 : width >= 700 ? 2 : 1;
  const narrowPhone = width < 360;

  useEffect(() => {
    Animated.timing(entrance, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== "web" }).start();
  }, [entrance]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setRecipes([]);
      setLoading(false);
      openAuth("signin");
      return;
    }
    setLoading(true);
    setLoadError(false);
    const recipesQuery = query(collection(db, "recipes"), where("ownerId", "==", user.uid));
    return onSnapshot(recipesQuery, (snapshot) => {
      const data = snapshot.docs.map((recipeDoc) => ({ id: recipeDoc.id, ...recipeDoc.data() }));
      setRecipes(data.sort((a, b) => getTimestamp(b.created_at) - getTimestamp(a.created_at)));
      setLoading(false);
    }, (error) => {
      console.error("Unable to load recipes", error);
      setLoadError(true);
      setLoading(false);
      showToast("Could not load your recipe collection.", "error", "Connection issue");
    });
  }, [authLoading, openAuth, retryCount, router, showToast, user]);

  const handleDelete = async (id) => {
    try { await deleteDoc(doc(db, "recipes", id)); showToast("Recipe deleted.", "success", "Deleted"); }
    catch (error) { console.error("Unable to delete recipe", error); showToast("Could not delete this recipe.", "error", "Delete failed"); }
  };
  const confirmDelete = async (recipe) => {
    const accepted = await confirm({
      title: "Delete recipe?",
      message: `Delete “${recipe.recipe_name}”? This action cannot be undone.`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      danger: true,
    });
    if (accepted) await handleDelete(recipe.id);
  };
  const toggleFavorite = async (recipe) => {
    try {
      await updateDoc(doc(db, "recipes", recipe.id), { favorite: !recipe.favorite });
      showToast(!recipe.favorite ? "Added to favourites." : "Removed from favourites.", "success", "Favourites updated");
    }
    catch (error) { console.error("Unable to update favorite", error); showToast("Could not update this favourite.", "error", "Update failed"); }
  };

  const categories = useMemo(() => Array.from(new Map(recipes
    .map((recipe) => typeof recipe.category === "string" ? recipe.category.trim() : "")
    .filter((category) => category && category.toLowerCase() !== "all")
    .map((category) => [category.toLowerCase(), category])).values()).sort((a, b) => a.localeCompare(b)), [recipes]);
  const normalizedSearch = search.trim().toLowerCase();
  const filtered = recipes.filter((recipe) => {
    const searchableText = [recipe.recipe_name, recipe.description, recipe.category, ...(Array.isArray(recipe.ingredients) ? recipe.ingredients : [])].join(" ").toLowerCase();
    const recipeCategory = typeof recipe.category === "string" ? recipe.category.trim().toLowerCase() : "";
    return searchableText.includes(normalizedSearch) && (!selectedCategory || recipeCategory === selectedCategory.toLowerCase()) && (!favoritesOnly || Boolean(recipe.favorite));
  });
  const sorted = [...filtered].sort((a, b) => sortBy === "name" ? (a.recipe_name || "").localeCompare(b.recipe_name || "") : sortBy === "quickest" ? totalTime(a) - totalTime(b) : getTimestamp(b.created_at) - getTimestamp(a.created_at));
  const clearFilters = () => { setSearch(""); setSelectedCategory(""); setFavoritesOnly(false); setSortBy("recent"); };
  const favoriteCount = recipes.filter((recipe) => recipe.favorite).length;
  const shortGreeting = getGreeting();

  if (authLoading) return <ScreenContainer><ScreenState kind="loading" title="Welcome to your recipe box" message="Getting your kitchen ready." /></ScreenContainer>;
  if (!user) {
    return (
      <ScreenContainer>
        <ScreenState
          kind="empty"
          title="Sign in to open your recipes"
          message="Your recipe collection is private to your account."
          actionLabel="Sign in"
          onAction={() => openAuth("signin")}
        />
      </ScreenContainer>
    );
  }

  const header = <Animated.View style={[styles.animated, { opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>
    <View style={styles.topBar}>
      <View style={styles.brandRow}><View style={styles.brandMark}><Icon name="restaurant-menu" size={20} color={COLORS.primary} /></View><Text style={styles.brand}>recipe box</Text></View>
      <Pressable onPress={() => router.push("/profile")} style={styles.profileButton} accessibilityRole="button" accessibilityLabel={user.isAnonymous ? "Guest account and save recipes" : "Open profile and account settings"}><Icon name={user.isAnonymous ? "person-outline" : "account-circle"} size={21} color={COLORS.primary} /></Pressable>
    </View>
    {user.isAnonymous ? <Pressable onPress={() => openAuth("signup")} style={styles.guestBanner}><Icon name="person-add-alt-1" size={16} color={COLORS.primary} /><Text style={styles.guestBannerText}>Guest kitchen · Create an account to keep your recipes</Text><Icon name="arrow-forward" size={15} color={COLORS.primary} /></Pressable> : null}
    <Text style={styles.greeting}>{shortGreeting}, chef ✨</Text>
    <Text style={styles.pageTitle}>What sounds good?</Text>
    <Text style={styles.pageSubtitle}>A little inspiration for your kitchen today.</Text>
    <View style={styles.hero}>
      <View style={styles.heroCopy}>
        <View style={styles.heroTag}><Icon name="favorite" size={13} color={COLORS.primary} /><Text style={styles.heroTagText}>MADE FOR YOUR TABLE</Text></View>
        <Text style={styles.heroTitle}>{recipes.length ? "Your recipes,\nall in one place." : "A cookbook\nfull of you."}</Text>
        <Text style={styles.heroSubtitle}>{recipes.length ? "Little favourites, ready whenever you are." : "Start saving the dishes you never want to forget."}</Text>
        <Pressable onPress={() => router.push("/screens/RecipeFormScreen?mode=add")} style={styles.heroButton}><Text style={styles.heroButtonText}>Add a recipe</Text><Icon name="arrow-forward" size={16} color={COLORS.surface} /></Pressable>
      </View>
      <View style={styles.heroArt}>
        <View style={styles.heroPlate}><Icon name="local-dining" size={64} color={COLORS.primary} /></View>
        <View style={styles.heroSparkle}><Icon name="auto-awesome" size={19} color="#BC5273" /></View>
      </View>
    </View>
    <View style={styles.statsRow}>
      <StatCard icon="menu-book" label="In your box" value={recipes.length} tone="pink" />
      <StatCard icon="favorite" label="Favourites" value={favoriteCount} tone="peach" />
      <StatCard icon="schedule" label="Quickest" value={recipes.length ? `${Math.min(...recipes.map(totalTime))}m` : "—"} tone="sage" />
    </View>
    <View style={styles.searchWrap}><AppTextField icon="search" value={search} onChangeText={setSearch} placeholder="Find a recipe or ingredient" autoCapitalize="none" style={styles.search} returnKeyType="search" /></View>
    <View style={styles.sectionHeading}>
      <View><Text style={styles.sectionTitle}>{favoritesOnly ? "Your favourites" : "Your collection"}</Text><Text style={styles.sectionSubtitle}>{loading ? "Gathering your recipes…" : `${filtered.length} ${filtered.length === 1 ? "recipe" : "recipes"}${filtered.length !== recipes.length ? ` of ${recipes.length}` : ""}`}</Text></View>
      <Pressable onPress={() => setFavoritesOnly((value) => !value)} style={[styles.favoriteToggle, favoritesOnly && styles.favoriteToggleActive]} accessibilityRole="button"><Icon name="favorite" size={17} color={favoritesOnly ? COLORS.surface : COLORS.primary} /><Text style={[styles.favoriteToggleText, favoritesOnly && styles.favoriteToggleTextActive]}>Saved</Text></Pressable>
    </View>
    {recipes.length > 0 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      <FilterChip label="All" selected={!selectedCategory} onPress={() => setSelectedCategory("")} />
      {categories.map((category) => <FilterChip key={category} label={category} selected={selectedCategory.toLowerCase() === category.toLowerCase()} onPress={() => setSelectedCategory(category)} />)}
    </ScrollView> : null}
    {recipes.length > 0 ? <View style={styles.sortRow}><Text style={styles.sortLabel}>SORT BY</Text>{SORT_OPTIONS.map((option) => <FilterChip key={option.value} label={option.label} selected={sortBy === option.value} onPress={() => setSortBy(option.value)} />)}</View> : null}
  </Animated.View>;

  return <ScreenContainer contentStyle={styles.screenContent}>
    {loading ? <FlatList data={[]} ListHeaderComponent={header} ListFooterComponent={<ScreenState kind="loading" title="Setting the table" message="Your recipe collection is on its way." />} contentContainerStyle={styles.listContent} /> : loadError ? <><FlatList data={[]} ListHeaderComponent={header} /><ScreenState kind="error" title="Recipes could not be loaded" message="Check your connection and Firebase settings, then try again." actionLabel="Try again" onAction={() => setRetryCount((count) => count + 1)} /></> : recipes.length === 0 ? <FlatList data={[]} ListHeaderComponent={header} ListFooterComponent={<ScreenState title="Your recipe box is ready" message="Save your first much-loved dish and make this space yours." icon="favorite-border" actionLabel="Add your first recipe" onAction={() => router.push("/screens/RecipeFormScreen?mode=add")} />} contentContainerStyle={styles.listContent} /> : sorted.length === 0 ? <FlatList data={[]} ListHeaderComponent={header} ListFooterComponent={<ScreenState title="Nothing in this little corner yet" message="Try another search or clear your filters." icon="search-off" actionLabel="Clear filters" onAction={clearFilters} />} contentContainerStyle={styles.listContent} /> : <FlatList key={columnCount} data={sorted} numColumns={columnCount} keyExtractor={(item) => item.id} ListHeaderComponent={header} columnWrapperStyle={columnCount > 1 ? styles.gridRow : undefined} renderItem={({ item }) => <RecipeItem recipe={item} grid={columnCount > 1} onEdit={() => router.push({ pathname: "/screens/RecipeFormScreen", params: { mode: "edit", recipeId: item.id } })} onDelete={() => confirmDelete(item)} onView={() => router.push({ pathname: "/screens/RecipeDetailsScreen", params: { recipeId: item.id } })} onToggleFavorite={() => toggleFavorite(item)} />} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false} />}
    <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, Platform.OS === "ios" ? 3 : 0) }, narrowPhone && styles.bottomBarNarrow]}>
      <Pressable style={styles.tabItem} onPress={() => { setFavoritesOnly(false); setSelectedCategory(""); }} accessibilityRole="button" accessibilityLabel="Show all recipes" accessibilityState={{ selected: !favoritesOnly }}><Icon name="home-filled" size={21} color={!favoritesOnly ? COLORS.primary : COLORS.textSecondary} /><Text style={[styles.tabLabel, !favoritesOnly && styles.tabLabelActive]}>Home</Text></Pressable>
      <Pressable style={styles.tabItem} onPress={() => setFavoritesOnly(true)} accessibilityRole="button" accessibilityLabel="Show saved recipes" accessibilityState={{ selected: favoritesOnly }}><Icon name="favorite-border" size={21} color={favoritesOnly ? COLORS.primary : COLORS.textSecondary} /><Text style={[styles.tabLabel, favoritesOnly && styles.tabLabelActive]}>Saved</Text></Pressable>
      <Pressable style={styles.addTab} onPress={() => router.push("/screens/RecipeFormScreen?mode=add")} accessibilityRole="button" accessibilityLabel="Add recipe"><Icon name="add" size={26} color={COLORS.surface} /></Pressable>
      <Pressable style={styles.tabItem} onPress={() => router.push("/profile")} accessibilityRole="button" accessibilityLabel="Open profile"><Icon name="account-circle" size={21} color={COLORS.textSecondary} /><Text style={styles.tabLabel}>Profile</Text></Pressable>
    </View>
  </ScreenContainer>;
}

function StatCard({ icon, label, value, tone }) { return <View style={styles.statCard}><View style={[styles.statIcon, tone === "pink" ? styles.statPink : tone === "peach" ? styles.statPeach : styles.statSage]}><Icon name={icon} size={17} color={COLORS.berry} /></View><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>; }
function getTimestamp(value) { if (value && typeof value.toMillis === "function") return value.toMillis(); if (typeof value === "string") return Date.parse(value) || 0; if (value instanceof Date) return value.getTime(); return 0; }
function totalTime(recipe) { return (Number(recipe.preparation_time) || 0) + (Number(recipe.cooking_time) || 0); }
function getGreeting() { const hour = new Date().getHours(); return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"; }
const SORT_OPTIONS = [{ label: "Recent", value: "recent" }, { label: "A–Z", value: "name" }, { label: "Quick", value: "quickest" }];

const styles = StyleSheet.create({
  screenContent: { paddingTop: 9, paddingBottom: 0 }, animated: { width: "100%" },
  topBar: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 19 }, brandRow: { flexDirection: "row", alignItems: "center", gap: 9 }, brandMark: { width: 35, height: 35, borderRadius: 13, backgroundColor: COLORS.blush, alignItems: "center", justifyContent: "center" }, brand: { fontSize: 17, color: COLORS.berry, fontWeight: "800", letterSpacing: -0.3 }, profileButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  guestBanner: { minHeight: 39, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 11, backgroundColor: COLORS.surfaceMuted, borderRadius: 12, marginBottom: 12 }, guestBannerText: { flex: 1, color: COLORS.berry, fontSize: 10, fontWeight: "700" },
  greeting: { color: COLORS.primary, fontSize: 12, fontWeight: "700", marginBottom: 5 }, pageTitle: { color: COLORS.berry, fontSize: 28, lineHeight: 34, fontWeight: "800", letterSpacing: -0.7 }, pageSubtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 5, marginBottom: 19 },
  hero: { minHeight: 204, borderRadius: 25, backgroundColor: "#F6E4E9", padding: 19, overflow: "hidden", flexDirection: "row", marginBottom: 14 }, heroCopy: { flex: 1, zIndex: 1 }, heroTag: { alignSelf: "flex-start", flexDirection: "row", gap: 5, alignItems: "center", backgroundColor: "rgba(255,255,255,0.86)", borderRadius: 99, paddingHorizontal: 9, paddingVertical: 5 }, heroTagText: { color: COLORS.berry, fontSize: 8, fontWeight: "800", letterSpacing: 0.7 }, heroTitle: { color: COLORS.berry, fontSize: 24, lineHeight: 28, fontWeight: "800", letterSpacing: -0.5, marginTop: 12 }, heroSubtitle: { maxWidth: 205, color: COLORS.textSecondary, fontSize: 11, lineHeight: 16, marginTop: 6 }, heroButton: { alignSelf: "flex-start", minHeight: 34, flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 11, marginTop: 13 }, heroButtonText: { color: COLORS.surface, fontSize: 11, fontWeight: "800" }, heroArt: { width: "35%", alignItems: "center", justifyContent: "center" }, heroPlate: { width: 116, height: 116, borderRadius: 58, backgroundColor: "rgba(255,255,255,0.64)", borderWidth: 10, borderColor: "rgba(255,255,255,0.32)", alignItems: "center", justifyContent: "center", transform: [{ rotate: "-10deg" }] }, heroSparkle: { position: "absolute", top: 15, right: 4, width: 32, height: 32, borderRadius: 16, backgroundColor: "#FFFAF7", alignItems: "center", justifyContent: "center" },
  statsRow: { flexDirection: "row", gap: 9, marginBottom: 20 }, statCard: { flex: 1, minWidth: 0, minHeight: 88, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, padding: 10 }, statIcon: { width: 28, height: 28, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 6 }, statPink: { backgroundColor: "#F8DDE6" }, statPeach: { backgroundColor: "#F9E8D7" }, statSage: { backgroundColor: "#E8EBDD" }, statValue: { color: COLORS.berry, fontSize: 16, lineHeight: 19, fontWeight: "800" }, statLabel: { color: COLORS.textSecondary, fontSize: 9, marginTop: 3 },
  searchWrap: { marginBottom: 20 }, search: { width: "100%" }, sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }, sectionTitle: { color: COLORS.berry, fontSize: 19, fontWeight: "800", letterSpacing: -0.25 }, sectionSubtitle: { color: COLORS.textSecondary, fontSize: 11, marginTop: 3 }, favoriteToggle: { minHeight: 35, flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 99, paddingHorizontal: 11, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border }, favoriteToggleActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary }, favoriteToggleText: { color: COLORS.primary, fontSize: 11, fontWeight: "700" }, favoriteToggleTextActive: { color: COLORS.surface }, chips: { gap: 8, paddingRight: 4, paddingBottom: 9 }, sortRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 14, flexWrap: "wrap" }, sortLabel: { color: COLORS.textSecondary, fontSize: 9, letterSpacing: 0.7, fontWeight: "800", marginRight: 2 },
  listContent: { paddingBottom: 18 }, gridRow: { gap: 12, marginBottom: 12 }, bottomBar: { minHeight: 72, flexDirection: "row", alignItems: "center", justifyContent: "space-around", backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border, marginHorizontal: -16, paddingHorizontal: 8, paddingBottom: Platform.OS === "ios" ? 3 : 0 }, tabItem: { minWidth: 60, minHeight: 48, alignItems: "center", justifyContent: "center", gap: 3 }, tabLabel: { color: COLORS.textSecondary, fontSize: 10, fontWeight: "700" }, tabLabelActive: { color: COLORS.primary }, addTab: { width: 48, height: 48, marginTop: -12, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", boxShadow: "0 5px 10px rgba(184, 61, 101, 0.18)", elevation: 4 },
  bottomBarNarrow: { marginHorizontal: -12 },
});
