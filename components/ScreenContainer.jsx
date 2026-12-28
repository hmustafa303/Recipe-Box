import { SafeAreaView, StyleSheet, View, useWindowDimensions } from "react-native";
import { COLORS } from "../styles/colors";

export default function ScreenContainer({ children, style, contentStyle }) {
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 600 ? 16 : width < 1024 ? 24 : 32;

  return (
    <SafeAreaView style={[styles.safeArea, style]}>
      <View style={[styles.content, { paddingHorizontal: horizontalPadding }, contentStyle]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, width: "100%", maxWidth: 1240, alignSelf: "center" },
});
