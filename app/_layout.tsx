import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack initialRouteName="index" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="screens/RecipeDetailsScreen" />
      <Stack.Screen name="screens/RecipeFormScreen" />
    </Stack>
  );
}
