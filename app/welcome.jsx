import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import ScreenContainer from "../components/ScreenContainer";
import { useAuth } from "../components/AuthProvider";
import { COLORS, RADII, SPACING } from "../styles/colors";
import { useNotifications } from "../components/NotificationProvider";

const STEPS = [
  { number: "01", icon: "edit-note", title: "Save what you love", body: "Write down the ingredients, timings and little details you want to remember." },
  { number: "02", icon: "favorite-border", title: "Make it yours", body: "Add favourites, sort by category and keep your own collection in one place." },
  { number: "03", icon: "restaurant", title: "Find it when hungry", body: "Search by recipe name or an ingredient already in your kitchen." },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { user, loading, signInGuest, openAuth } = useAuth();
  const { showToast } = useNotifications();
  const { width } = useWindowDimensions();
  const compact = width < 700;
  const narrowPhone = width < 380;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, { toValue: 1, duration: 560, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== "web" }).start();
  }, [entrance]);

  const continueAsGuest = async () => {
    setError("");
    if (user) { router.push("/dashboard"); return; }
    setBusy(true);
    try { await signInGuest(); showToast("Guest kitchen opened.", "success", "Welcome"); router.replace("/dashboard"); }
    catch (authError) {
      setError(authError.code === "auth/operation-not-allowed" ? "Guest access is not enabled in Firebase yet. You can sign in or create an account instead." : "Guest access could not connect. Check your connection and Firebase setup.");
    } finally { setBusy(false); }
  };

  const accountAction = user?.isAnonymous ? "Save my recipes" : user ? "Open my recipe box" : "Create your recipe box";
  const accountPress = () => {
    if (user?.isAnonymous) openAuth("signup");
    else if (user) router.push("/dashboard");
    else openAuth("signup");
  };

  return <ScreenContainer contentStyle={styles.screenContent}>
    <StatusBar barStyle="dark-content" />
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <Animated.View style={[styles.page, { opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}><View style={styles.brandIcon}><Icon name="restaurant-menu" size={20} color={COLORS.primary} /></View><Text style={styles.brand}>recipe box</Text></View>
          {!user ? <Pressable onPress={() => openAuth("signin")} accessibilityRole="button" style={styles.signInLink}><Text style={styles.signInText}>Sign in</Text><Icon name="arrow-forward" size={16} color={COLORS.primary} /></Pressable> : null}
        </View>

        <View style={[styles.hero, compact && styles.heroCompact, narrowPhone && styles.heroNarrow]}>
          <View style={[styles.heroArt, compact && styles.heroArtCompact, narrowPhone && styles.heroArtNarrow]}>
            <View style={[styles.artHalo, compact && styles.artHaloCompact]} />
            <View style={[styles.plateOuter, compact && styles.plateOuterCompact]}><View style={[styles.plateInner, compact && styles.plateInnerCompact]}><Icon name="ramen-dining" size={compact ? 61 : 79} color={COLORS.primary} /></View></View>
            <View style={[styles.artLeaf, compact && styles.artLeafCompact]}><Icon name="spa" size={25} color={COLORS.secondary} /></View>
            <View style={[styles.artHeart, compact && styles.artHeartCompact]}><Icon name="favorite" size={16} color={COLORS.primary} /></View>
            <View style={[styles.artNote, compact && styles.artNoteCompact]}><Text style={styles.artNoteLabel}>MADE WITH</Text><Text style={styles.artNoteValue}>a little love</Text></View>
          </View>
          <View style={[styles.heroCopy, compact && styles.heroCopyCompact]}>
            <View style={styles.eyebrowPill}><Icon name="auto-awesome" size={13} color={COLORS.primary} /><Text style={styles.eyebrow}>YOUR LITTLE CORNER OF THE KITCHEN</Text></View>
            <Text style={[styles.title, compact && styles.titleCompact, narrowPhone && styles.titleNarrow]}>A little joy in every recipe.</Text>
            <Text style={[styles.subtitle, compact && styles.subtitleCompact]}>Keep your favourite meals close, find inspiration in what you have, and make your cookbook feel like yours.</Text>
            <View style={[styles.heroActions, compact && styles.heroActionsCompact]}>
              <AppButton label={accountAction} icon={user ? "menu-book" : "favorite"} onPress={accountPress} disabled={loading} style={styles.primaryButton} />
              {!user ? <AppButton label="Continue as guest" icon="arrow-forward" variant="secondary" onPress={continueAsGuest} loading={busy} disabled={loading} style={styles.guestButton} /> : null}
            </View>
            {!user && !loading ? <Text style={styles.guestHint}>Guest mode creates a temporary private account. Upgrade it later to keep your recipes.</Text> : null}
            {user?.isAnonymous ? <Text style={styles.guestHint}>You’re exploring as a guest. Create an account to keep these recipes.</Text> : null}
            {error ? <View style={styles.errorBox}><Icon name="info-outline" size={17} color={COLORS.error} /><Text style={styles.errorText}>{error}</Text></View> : null}
          </View>
        </View>

        <View style={[styles.trustRow, compact && styles.trustRowCompact]}>
          <Trust icon="account-circle" label="Your own collection" compact={compact} />
          <View style={styles.trustDivider} />
          <Trust icon="sync" label="Updates as you cook" compact={compact} />
          <View style={styles.trustDivider} />
          <Trust icon="search" label="Easy to find" compact={compact} />
        </View>

        <View style={[styles.sectionHead, compact && styles.sectionHeadCompact]}><Text style={styles.sectionEyebrow}>A SIMPLE LITTLE ROUTINE</Text><Text style={[styles.sectionTitle, compact && styles.sectionTitleCompact]}>From saved to served.</Text><Text style={styles.sectionSubtitle}>Everything you need to make your recipes work for you.</Text></View>
        <View style={[styles.steps, compact && styles.stepsCompact]}>{STEPS.map((item) => <View key={item.number} style={[styles.stepCard, compact && styles.stepCardCompact]}><View style={styles.stepTop}><View style={styles.stepIcon}><Icon name={item.icon} size={20} color={COLORS.primary} /></View><Text style={styles.stepNumber}>{item.number}</Text></View><Text style={[styles.stepTitle, compact && styles.stepTitleCompact]}>{item.title}</Text><Text style={styles.stepBody}>{item.body}</Text></View>)}</View>

        <View style={[styles.featurePanel, compact && styles.featurePanelCompact]}>
          <View style={[styles.featureIntro, compact && styles.featureIntroCompact]}><Text style={styles.sectionEyebrow}>YOUR COOKBOOK, A LITTLE MORE HELPFUL</Text><Text style={styles.featureTitle}>All your good ideas, ready for later.</Text><Text style={styles.featureBody}>Recipe Box brings your notes, ingredients and favourites together, with live cloud sync when you’re signed in.</Text></View>
          <View style={[styles.featureGrid, compact && styles.featureGridCompact]}>
            <Feature icon="manage-search" title="Search as you type" body="Find a dish or ingredient straight away." compact={compact} />
            <Feature icon="favorite" title="Keep favourites" body="Save the recipes you make again and again." compact={compact} />
            <Feature icon="tune" title="Add the details" body="Track servings, cuisine, difficulty and time." compact={compact} />
            <Feature icon="cloud-done" title="Your own account" body="Sign in to link recipes to your account." compact={compact} />
          </View>
        </View>

        <View style={[styles.bottomCta, compact && styles.bottomCtaCompact]}><View style={styles.bottomIcon}><Icon name="restaurant" size={23} color={COLORS.primary} /></View><Text style={[styles.bottomTitle, compact && styles.bottomTitleCompact]}>Your next favourite is waiting.</Text><Text style={[styles.bottomCopy, compact && styles.bottomCopyCompact]}>Start with one recipe you already love.</Text><AppButton label={accountAction} icon="arrow-forward" onPress={accountPress} disabled={loading} style={styles.bottomButton} />{!user ? <Pressable onPress={continueAsGuest} disabled={loading} style={styles.bottomGuest}><Text style={styles.bottomGuestText}>Or take a look as a guest</Text></Pressable> : null}</View>
        <Text style={styles.footer}>Made for the recipes that bring everyone back to the table.</Text>
      </Animated.View>
    </ScrollView>
  </ScreenContainer>;
}

function Trust({ icon, label, compact }) { return <View style={[styles.trustItem, compact && styles.trustItemCompact]}><Icon name={icon} size={16} color={COLORS.secondary} /><Text style={[styles.trustText, compact && styles.trustTextCompact]}>{label}</Text></View>; }
function Feature({ icon, title, body, compact }) { return <View style={[styles.featureCard, compact && styles.featureCardCompact]}><View style={styles.featureIcon}><Icon name={icon} size={18} color={COLORS.primary} /></View><View style={styles.featureCopy}><Text style={[styles.featureCardTitle, compact && styles.featureCardTitleCompact]}>{title}</Text><Text style={[styles.featureCardBody, compact && styles.featureCardBodyCompact]}>{body}</Text></View></View>; }

const styles = StyleSheet.create({
  screenContent: { paddingTop: 8, paddingBottom: 0 }, scrollContent: { width: "100%", flexGrow: 1, paddingBottom: SPACING.xl }, page: { width: "100%", maxWidth: 1080, alignSelf: "center" },
  topBar: { minHeight: 54, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }, brandRow: { flexDirection: "row", alignItems: "center", gap: 9 }, brandIcon: { width: 36, height: 36, borderRadius: 13, backgroundColor: COLORS.blush, alignItems: "center", justifyContent: "center" }, brand: { color: COLORS.berry, fontSize: 17, fontWeight: "800", letterSpacing: -0.3 }, signInLink: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12 }, signInText: { color: COLORS.primary, fontSize: 13, fontWeight: "800" },
  hero: { minHeight: 430, flexDirection: "row", alignItems: "center", overflow: "hidden", backgroundColor: "#F6E4E9", borderRadius: 30, padding: 30, gap: 15 }, heroCopy: { flex: 1.1, zIndex: 1 }, eyebrowPill: { minHeight: 30, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(255,255,255,0.86)", borderRadius: RADII.pill, paddingHorizontal: 11 }, eyebrow: { color: COLORS.berry, fontSize: 9, fontWeight: "800", letterSpacing: 0.75 }, title: { maxWidth: 520, color: COLORS.berry, fontSize: 48, lineHeight: 53, fontWeight: "800", letterSpacing: -1.5, marginTop: 19 }, subtitle: { maxWidth: 490, color: COLORS.textSecondary, fontSize: 15, lineHeight: 24, marginTop: 14 }, heroActions: { maxWidth: 370, gap: 10, marginTop: 22 }, primaryButton: { minHeight: 54 }, guestButton: { minHeight: 50, backgroundColor: "rgba(255,255,255,0.92)" }, guestHint: { maxWidth: 370, color: COLORS.textSecondary, fontSize: 11, lineHeight: 17, marginTop: 9 }, errorBox: { maxWidth: 370, flexDirection: "row", alignItems: "flex-start", gap: 7, backgroundColor: "#FFF3F0", borderRadius: RADII.md, padding: 11, marginTop: 12 }, errorText: { flex: 1, color: COLORS.error, fontSize: 12, lineHeight: 18 },
  heroArt: { flex: 0.9, minWidth: 230, height: 340, alignItems: "center", justifyContent: "center" }, artHalo: { position: "absolute", width: 320, height: 320, borderRadius: 160, backgroundColor: "rgba(255,255,255,0.3)" }, plateOuter: { width: 270, height: 270, borderRadius: 135, backgroundColor: "rgba(255,255,255,0.5)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.7)" }, plateInner: { width: 210, height: 210, borderRadius: 105, backgroundColor: "#FFFAF8", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 18px rgba(82, 38, 58, 0.08)", elevation: 3 }, artLeaf: { position: "absolute", top: 30, left: 26, width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.sage, alignItems: "center", justifyContent: "center" }, artHeart: { position: "absolute", top: 56, right: 23, width: 39, height: 39, borderRadius: 20, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center" }, artNote: { position: "absolute", bottom: 18, right: -1, backgroundColor: COLORS.surface, borderRadius: 15, paddingHorizontal: 14, paddingVertical: 10, transform: [{ rotate: "-4deg" }] }, artNoteLabel: { color: COLORS.textSecondary, fontSize: 8, fontWeight: "800", letterSpacing: 0.8 }, artNoteValue: { color: COLORS.berry, fontSize: 13, fontWeight: "800", marginTop: 2 },
  trustRow: { minHeight: 74, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 22, borderBottomWidth: 1, borderBottomColor: COLORS.border }, trustItem: { flexDirection: "row", alignItems: "center", gap: 7 }, trustItemCompact: { flexDirection: "column", gap: 5, flex: 1 }, trustText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: "700" }, trustTextCompact: { fontSize: 9, textAlign: "center" }, trustDivider: { width: 1, height: 20, backgroundColor: COLORS.border },
  sectionHead: { alignItems: "center", marginTop: 62, marginBottom: 24, paddingHorizontal: 14 }, sectionEyebrow: { color: COLORS.primary, fontSize: 9, letterSpacing: 1.15, fontWeight: "800", textAlign: "center" }, sectionTitle: { color: COLORS.berry, fontSize: 31, lineHeight: 38, fontWeight: "800", letterSpacing: -0.8, marginTop: 9, textAlign: "center" }, sectionSubtitle: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 7, textAlign: "center" },
  steps: { flexDirection: "row", gap: 13 }, stepCard: { flex: 1, minHeight: 176, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.lg, padding: 18 }, stepTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, stepIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: COLORS.surfaceMuted, alignItems: "center", justifyContent: "center" }, stepNumber: { color: "#D6C1CA", fontSize: 17, fontWeight: "800" }, stepTitle: { color: COLORS.berry, fontSize: 15, fontWeight: "800", marginTop: 17 }, stepBody: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 6 },
  featurePanel: { flexDirection: "row", gap: 25, marginTop: 18, padding: 25, backgroundColor: "#F4F2EA", borderRadius: RADII.lg }, featurePanelCompact: { flexDirection: "column", gap: 16, padding: 17 }, featureIntro: { flex: 0.8, justifyContent: "center" }, featureIntroCompact: { flexGrow: 0, flexShrink: 0, flexBasis: "auto" }, featureTitle: { color: COLORS.berry, fontSize: 24, lineHeight: 29, fontWeight: "800", marginTop: 10 }, featureBody: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 19, marginTop: 8 }, featureGrid: { flex: 1.2, flexDirection: "row", flexWrap: "wrap", gap: 10 }, featureGridCompact: { flexGrow: 0, flexShrink: 0, flexBasis: "auto", gap: 8 }, featureCard: { width: "48%", minHeight: 90, flexGrow: 1, flexBasis: 140, flexDirection: "row", alignItems: "flex-start", gap: 9, padding: 12, backgroundColor: COLORS.surface, borderRadius: 14 }, featureCardCompact: { minHeight: 96, flexBasis: 125, padding: 10 }, featureIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: COLORS.blush, alignItems: "center", justifyContent: "center" }, featureCopy: { flex: 1 }, featureCardTitle: { color: COLORS.berry, fontSize: 11, fontWeight: "800" }, featureCardTitleCompact: { fontSize: 10 }, featureCardBody: { color: COLORS.textSecondary, fontSize: 10, lineHeight: 15, marginTop: 4 }, featureCardBodyCompact: { fontSize: 9, lineHeight: 14 },
  bottomCta: { alignItems: "center", marginTop: 54, marginBottom: 25, padding: 25, backgroundColor: COLORS.surfaceMuted, borderRadius: 25 }, bottomIcon: { width: 45, height: 45, borderRadius: 16, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center" }, bottomTitle: { color: COLORS.berry, fontSize: 22, fontWeight: "800", textAlign: "center", marginTop: 11 }, bottomCopy: { color: COLORS.textSecondary, fontSize: 12, marginTop: 5 }, bottomButton: { width: "100%", maxWidth: 330, minHeight: 52, marginTop: 16 }, bottomGuest: { minHeight: 44, alignItems: "center", justifyContent: "center", paddingHorizontal: 10 }, bottomGuestText: { color: COLORS.primary, fontSize: 12, fontWeight: "800" }, footer: { color: COLORS.textSecondary, fontSize: 10, lineHeight: 16, textAlign: "center", paddingHorizontal: 14, paddingBottom: 8 },
  heroCompact: { width: "100%", minHeight: 0, alignItems: "stretch", flexDirection: "column", padding: 17, gap: 0 }, heroNarrow: { padding: 14, borderRadius: 25 }, heroCopyCompact: { order: -1, width: "100%", flexGrow: 0, flexShrink: 0, flexBasis: "auto", marginTop: 4 }, titleCompact: { width: "100%", maxWidth: 450, fontSize: 35, lineHeight: 40, letterSpacing: -0.9, marginTop: 12 }, titleNarrow: { fontSize: 32, lineHeight: 36, letterSpacing: -0.75 }, subtitleCompact: { width: "100%", fontSize: 13, lineHeight: 20, marginTop: 8 }, heroActionsCompact: { width: "100%", marginTop: 15 }, heroArtCompact: { minWidth: 0, width: "100%", height: 150, flexGrow: 0, flexShrink: 0, flexBasis: "auto", marginTop: 14, marginBottom: 0 }, heroArtNarrow: { height: 136, marginTop: 10 }, artHaloCompact: { width: 146, height: 146, borderRadius: 73 }, plateOuterCompact: { width: 138, height: 138, borderRadius: 69 }, plateInnerCompact: { width: 106, height: 106, borderRadius: 53 }, artLeafCompact: { top: 1, left: "17%", width: 37, height: 37 }, artHeartCompact: { top: 4, right: "17%", width: 33, height: 33 }, artNoteCompact: { bottom: 1, right: "12%", paddingVertical: 7, paddingHorizontal: 11 }, trustRowCompact: { width: "100%", justifyContent: "space-around", gap: 5, paddingVertical: 13 }, sectionHeadCompact: { width: "100%", alignItems: "center", marginTop: 40, marginBottom: 20 }, sectionTitleCompact: { maxWidth: "100%", fontSize: 26, lineHeight: 32 }, stepsCompact: { width: "100%", flexDirection: "column", gap: 10 }, stepCardCompact: { minHeight: 135, padding: 15 }, stepTitleCompact: { marginTop: 11 }, bottomCtaCompact: { width: "100%", marginTop: 36, padding: 20 }, bottomTitleCompact: { fontSize: 20 }, bottomCopyCompact: { fontSize: 11, textAlign: "center" },
});
