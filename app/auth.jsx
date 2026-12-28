import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons, MaterialIcons as Icon } from "@expo/vector-icons";
import AppButton from "../components/AppButton";
import AppTextField from "../components/AppTextField";
import ScreenContainer from "../components/ScreenContainer";
import ScreenState from "../components/ScreenState";
import { useAuth } from "../components/AuthProvider";
import { COLORS, RADII, SPACING } from "../styles/colors";

export default function AuthScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams();
  const { user, loading: authLoading, signIn, signUp, signInGoogle, upgradeGuest, resetPassword } = useAuth();
  const [creatingAccount, setCreatingAccount] = useState(mode === "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => { setCreatingAccount(mode === "signup" || Boolean(user?.isAnonymous)); }, [mode, user?.isAnonymous]);
  useEffect(() => { if (!authLoading && user && !user.isAnonymous) router.replace("/dashboard"); }, [authLoading, router, user]);

  const submit = async () => {
    setError("");
    setNotice("");
    if (!email.trim()) { setError("Enter your email address."); return; }
    if (!password) { setError("Enter your password."); return; }
    if (creatingAccount && password.length < 6) { setError("Use at least 6 characters for your password."); return; }
    setBusy(true);
    try {
      if (creatingAccount && user?.isAnonymous) await upgradeGuest(email, password);
      else if (creatingAccount) await signUp(email, password);
      else await signIn(email, password);
      router.replace("/dashboard");
    } catch (authError) {
      if (user?.isAnonymous && ["auth/email-already-in-use", "auth/credential-already-in-use"].includes(authError.code)) {
        setError("That email already belongs to another account. These guest recipes stay with this temporary account and are not merged automatically.");
      } else {
        setError(getAuthMessage(authError.code));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setError("");
    setNotice("");
    if (!email.trim()) { setError("Enter your email first so we know where to send the reset link."); return; }
    setBusy(true);
    try {
      await resetPassword(email);
      setNotice("If an account uses that email, Firebase will send a password reset link.");
    } catch (authError) {
      setError(getAuthMessage(authError.code));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await signInGoogle();
      router.replace("/dashboard");
    } catch (authError) {
      setError(getAuthMessage(authError.code));
    } finally {
      setBusy(false);
    }
  };

  if (authLoading) return <ScreenContainer><ScreenState kind="loading" title="Opening your recipe box" message="Checking your account." /></ScreenContainer>;
  if (user && !user.isAnonymous) return <ScreenContainer><ScreenState kind="loading" title="You’re signed in" message="Opening your recipes." /></ScreenContainer>;

  return <ScreenContainer contentStyle={styles.screenContent}>
    <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <View style={styles.brandRow}><View style={styles.brandIcon}><Icon name="restaurant-menu" size={20} color={COLORS.primary} /></View><Text style={styles.brand}>recipe box</Text></View>
        <View style={styles.heroIcon}><Icon name={creatingAccount ? "favorite" : "lock-outline"} size={25} color={COLORS.primary} /></View>
        <Text style={styles.eyebrow}>{creatingAccount ? "YOUR RECIPES, JUST FOR YOU" : "WELCOME BACK"}</Text>
        <Text style={styles.title}>{creatingAccount ? "Make it yours." : "Come on in."}</Text>
        <Text style={styles.subtitle}>{user?.isAnonymous ? "Create an account to keep these guest recipes. They will stay in this collection." : creatingAccount ? "Create an account to keep your collection linked to your login and in sync." : "Sign in to open your personal recipe collection."}</Text>

        <View style={styles.fields}>
          <AppTextField label="Email address" icon="mail-outline" placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" returnKeyType="next" />
          <AppTextField label="Password" icon="lock-outline" placeholder="At least 6 characters" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete={creatingAccount ? "new-password" : "current-password"} textContentType={creatingAccount ? "newPassword" : "password"} onSubmitEditing={submit} returnKeyType="go" />
        </View>

        {error ? <View style={styles.errorBox} accessibilityRole="alert"><Icon name="error-outline" size={18} color={COLORS.error} /><Text style={styles.errorText}>{error}</Text></View> : null}
        {notice ? <View style={styles.noticeBox} accessibilityRole="status"><Icon name="mark-email-read" size={18} color={COLORS.secondary} /><Text style={styles.noticeText}>{notice}</Text></View> : null}

        <AppButton label={creatingAccount ? "Create account" : "Sign in"} icon={creatingAccount ? "arrow-forward" : "login"} onPress={submit} loading={busy} style={styles.submit} />
        {Platform.OS === "web" ? <>
          <View style={styles.providerDivider}><View style={styles.dividerLine} /><Text style={styles.dividerLabel}>OR</Text><View style={styles.dividerLine} /></View>
          <Pressable onPress={handleGoogleSignIn} disabled={busy || authLoading} style={({ pressed }) => [styles.googleButton, pressed && styles.googleButtonPressed, (busy || authLoading) && styles.googleButtonDisabled]} accessibilityRole="button" accessibilityLabel="Continue with Google">
            <MaterialCommunityIcons name="google" size={19} color="#4285F4" />
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </Pressable>
        </> : null}
        {!creatingAccount && !user?.isAnonymous ? <Pressable onPress={handleReset} disabled={busy} style={styles.resetButton} accessibilityRole="button" accessibilityLabel="Forgot your password? Send a reset email."><Text style={styles.resetText}>Forgot your password?</Text></Pressable> : null}

        {!user?.isAnonymous ? <View style={styles.switchRow}><Text style={styles.switchText}>{creatingAccount ? "Already have an account?" : "New to Recipe Box?"}</Text><Pressable onPress={() => { setCreatingAccount((value) => !value); setError(""); setNotice(""); }} accessibilityRole="button" style={styles.switchTouch}><Text style={styles.switchAction}>{creatingAccount ? "Sign in" : "Create account"}</Text></Pressable></View> : null}
        <View style={styles.privacyNote}><Icon name={user?.isAnonymous ? "sync" : "verified-user"} size={16} color={COLORS.secondary} /><Text style={styles.privacyText}>{user?.isAnonymous ? "Your guest recipes will be kept when you upgrade." : "Recipes are linked to your signed-in account."}</Text></View>
      </View>
    </ScrollView>
  </ScreenContainer>;
}

function getAuthMessage(code) {
  const messages = {
    "auth/invalid-email": "That email address does not look right.",
    "auth/invalid-credential": "Email or password is incorrect. Try again.",
    "auth/user-not-found": "No account was found for that email.",
    "auth/wrong-password": "That password did not match. Try again.",
    "auth/email-already-in-use": "An account already uses that email. Sign in instead.",
    "auth/weak-password": "Choose a stronger password with at least 6 characters.",
    "auth/too-many-requests": "Too many attempts. Wait a little, then try again.",
    "auth/network-request-failed": "Could not reach Firebase. Check your connection and try again.",
    "auth/operation-not-allowed": "Email/password or anonymous sign-in is not enabled for this Firebase project yet.",
    "auth/configuration-not-found": "Firebase Authentication is not configured for this project yet.",
    "auth/credential-already-in-use": "That email already has an account. Sign in to it first; guest recipes cannot be merged automatically.",
    "auth/provider-already-linked": "This guest account has already been upgraded.",
    "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in window. Allow pop-ups and try again.",
    "auth/cancelled-popup-request": "Another sign-in window is already open.",
    "auth/account-exists-with-different-credential": "That email already uses another sign-in method. Sign in with that method first.",
  };
  return messages[code] || "Your account request could not be completed. Please try again.";
}

const styles = StyleSheet.create({
  screenContent: { paddingTop: SPACING.xl, paddingBottom: SPACING.xl }, scrollContent: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: SPACING.lg },
  card: { width: "100%", maxWidth: 500, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.lg, padding: SPACING.xl },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: SPACING.xxl }, brandIcon: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: COLORS.blush }, brand: { color: COLORS.berry, fontSize: 17, fontWeight: "800" },
  heroIcon: { width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 17, backgroundColor: COLORS.surfaceMuted, marginBottom: SPACING.md }, eyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 }, title: { color: COLORS.berry, fontSize: 31, lineHeight: 38, fontWeight: "800", marginTop: SPACING.sm }, subtitle: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 21, marginTop: SPACING.sm, marginBottom: SPACING.xl },
  fields: { gap: SPACING.lg }, errorBox: { flexDirection: "row", alignItems: "flex-start", gap: SPACING.sm, backgroundColor: "#FFF0EF", borderRadius: RADII.md, padding: SPACING.md, marginTop: SPACING.lg }, errorText: { flex: 1, color: COLORS.error, fontSize: 13, lineHeight: 19 }, noticeBox: { flexDirection: "row", alignItems: "flex-start", gap: SPACING.sm, backgroundColor: "#EEF4EE", borderRadius: RADII.md, padding: SPACING.md, marginTop: SPACING.lg }, noticeText: { flex: 1, color: COLORS.secondary, fontSize: 13, lineHeight: 19 },
  submit: { minHeight: 54, marginTop: SPACING.xl }, providerDivider: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: SPACING.md }, dividerLine: { height: 1, flex: 1, backgroundColor: COLORS.border }, dividerLabel: { color: COLORS.textSecondary, fontSize: 10, fontWeight: "700", letterSpacing: 0.7 }, googleButton: { minHeight: 50, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.lg, marginTop: SPACING.md }, googleButtonPressed: { backgroundColor: COLORS.surfaceMuted }, googleButtonDisabled: { opacity: 0.55 }, googleButtonText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: "700" }, resetButton: { alignSelf: "center", minHeight: 44, alignItems: "center", justifyContent: "center", paddingHorizontal: SPACING.md }, resetText: { color: COLORS.primary, fontSize: 13, fontWeight: "700" }, switchRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 5, marginTop: SPACING.lg }, switchText: { color: COLORS.textSecondary, fontSize: 13 }, switchTouch: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 }, switchAction: { color: COLORS.primary, fontSize: 13, fontWeight: "800" }, privacyNote: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, marginTop: SPACING.xl }, privacyText: { color: COLORS.textSecondary, fontSize: 11 },
});
