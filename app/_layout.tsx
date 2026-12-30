import { Stack, usePathname } from "expo-router";
import Head from "expo-router/head";
import { AuthProvider } from "../components/AuthProvider";
import { NotificationProvider } from "../components/NotificationProvider";
import { COLORS } from "../styles/colors";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "react-native";

export default function RootLayout() {
  const pathname = usePathname();
  const title = pathname.startsWith("/auth")
    ? "Sign in | Recipe Box"
    : pathname.startsWith("/dashboard")
      ? "My Recipes | Recipe Box"
      : pathname.startsWith("/profile")
        ? "Profile | Recipe Box"
        : pathname.startsWith("/screens/RecipeFormScreen")
          ? "Recipe Editor | Recipe Box"
          : pathname.startsWith("/screens/RecipeDetailsScreen")
            ? "Recipe Details | Recipe Box"
            : "Recipe Box";

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} translucent={false} />
      <NotificationProvider>
      <AuthProvider>
      <Head>
        <title>{title}</title>
        <meta name="description" content="Save, organise, search and manage your favourite recipes." />
        <meta name="theme-color" content="#FFFAF7" />
      </Head>
      <Stack initialRouteName="welcome" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="welcome" options={{ title: "Recipe Box" }} />
        <Stack.Screen name="auth" options={{ title: "Sign in | Recipe Box" }} />
        <Stack.Screen name="index" options={{ title: "Recipe Box" }} />
        <Stack.Screen name="dashboard" options={{ title: "My Recipes | Recipe Box" }} />
        <Stack.Screen name="profile" options={{ title: "Profile | Recipe Box" }} />
        <Stack.Screen name="screens/RecipeDetailsScreen" options={{ title: "Recipe Details | Recipe Box" }} />
        <Stack.Screen name="screens/RecipeFormScreen" options={{ title: "Recipe Editor | Recipe Box" }} />
      </Stack>
      </AuthProvider>
      </NotificationProvider>
    </SafeAreaProvider>
  );
}
