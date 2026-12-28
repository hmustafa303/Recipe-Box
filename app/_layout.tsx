import { Stack } from "expo-router";
import { AuthProvider } from "../components/AuthProvider";

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack initialRouteName="welcome" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="index" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="screens/RecipeDetailsScreen" />
        <Stack.Screen name="screens/RecipeFormScreen" />
      </Stack>
    </AuthProvider>
  );
}
