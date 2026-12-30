import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../styles/colors";

export default function ScreenContainer({ children, style, contentStyle }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const horizontalPadding = width < 360 ? 12 : width < 600 ? 16 : width < 1024 ? 24 : 32;
  const safeHorizontalPadding = horizontalPadding + Math.max(insets.left, insets.right);

  return (
    <View
      style={[
        styles.safeArea,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        style,
      ]}
    >
      <View style={[styles.content, { width: Math.max(0, width - safeHorizontalPadding * 2) }, contentStyle]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, maxWidth: 1240, alignSelf: "center", boxSizing: "border-box" },
});
