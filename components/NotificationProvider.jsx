import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Animated, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons as Icon } from "@expo/vector-icons";
import { COLORS, RADII, SPACING } from "../styles/colors";
import AppButton from "./AppButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const toastTranslate = useRef(new Animated.Value(-12)).current;
  const toastTimer = useRef(null);
  const confirmationResolver = useRef(null);

  const showToast = useCallback((message, type = "success", title) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type, title });
    toastOpacity.setValue(0);
    toastTranslate.setValue(-12);
    Animated.parallel([
      Animated.timing(toastOpacity, { toValue: 1, duration: 180, useNativeDriver: Platform.OS !== "web" }),
      Animated.timing(toastTranslate, { toValue: 0, duration: 180, useNativeDriver: Platform.OS !== "web" }),
    ]).start();
    toastTimer.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(toastOpacity, { toValue: 0, duration: 160, useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(toastTranslate, { toValue: -12, duration: 160, useNativeDriver: Platform.OS !== "web" }),
      ]).start(() => setToast(null));
    }, 3200);
  }, [toastOpacity, toastTranslate]);

  const confirm = useCallback(({ title, message, confirmLabel = "Yes", cancelLabel = "No", danger = false }) =>
    new Promise((resolve) => {
      confirmationResolver.current = resolve;
      setConfirmation({ title, message, confirmLabel, cancelLabel, danger });
    }), []);

  const resolveConfirmation = (accepted) => {
    confirmationResolver.current?.(accepted);
    confirmationResolver.current = null;
    setConfirmation(null);
  };

  const toastConfig = toast?.type === "error"
    ? { icon: "error-outline", color: COLORS.error, background: "#FFF0EF" }
    : toast?.type === "info"
      ? { icon: "info-outline", color: COLORS.info, background: "#EEF4FA" }
      : toast?.type === "warning"
        ? { icon: "warning-amber", color: COLORS.warning, background: "#FFF7E8" }
        : { icon: "check-circle-outline", color: COLORS.success, background: "#EEF5EF" };

  return (
    <NotificationContext.Provider value={{ showToast, confirm }}>
      {children}
      {toast ? (
        <Animated.View
          accessibilityRole="alert"
          style={[
            styles.toast,
            { top: Math.max(insets.top + 12, 18), opacity: toastOpacity, transform: [{ translateY: toastTranslate }], backgroundColor: toastConfig.background, borderColor: toastConfig.color },
          ]}
        >
          <View style={[styles.toastIcon, { backgroundColor: toastConfig.color }]}>
            <Icon name={toastConfig.icon} size={19} color={COLORS.surface} />
          </View>
          <View style={styles.toastCopy}>
            {toast.title ? <Text style={styles.toastTitle}>{toast.title}</Text> : null}
            <Text style={styles.toastMessage}>{toast.message}</Text>
          </View>
          <Pressable onPress={() => setToast(null)} style={styles.toastClose} accessibilityRole="button" accessibilityLabel="Dismiss notification">
            <Icon name="close" size={18} color={COLORS.textSecondary} />
          </Pressable>
        </Animated.View>
      ) : null}
      <Modal transparent visible={Boolean(confirmation)} animationType="fade" onRequestClose={() => resolveConfirmation(false)}>
        {confirmation ? (
          <View style={[styles.modalBackdrop, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
            <View style={styles.modalCard}>
              <View style={[styles.modalIcon, confirmation.danger && styles.modalIconDanger]}>
                <Icon name={confirmation.danger ? "delete-outline" : "help-outline"} size={25} color={confirmation.danger ? COLORS.error : COLORS.primary} />
              </View>
              <Text style={styles.modalTitle}>{confirmation.title}</Text>
              <Text style={styles.modalMessage}>{confirmation.message}</Text>
              <View style={styles.modalActions}>
                <AppButton label={confirmation.cancelLabel} variant="outline" onPress={() => resolveConfirmation(false)} style={styles.modalCancel} />
                <AppButton label={confirmation.confirmLabel} variant={confirmation.danger ? "danger" : "primary"} onPress={() => resolveConfirmation(true)} style={styles.modalConfirm} />
              </View>
            </View>
          </View>
        ) : null}
      </Modal>
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications must be used inside NotificationProvider");
  return context;
}

const styles = StyleSheet.create({
  toast: { position: "absolute", zIndex: 1000, top: Platform.OS === "web" ? 18 : 48, left: 16, right: 16, maxWidth: 430, alignSelf: "center", minHeight: 72, flexDirection: "row", alignItems: "center", gap: SPACING.md, borderWidth: 1, borderRadius: RADII.lg, padding: SPACING.md, boxShadow: "0 10px 30px rgba(82, 38, 58, 0.16)", elevation: 8 },
  toastIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  toastCopy: { flex: 1, minWidth: 0 },
  toastTitle: { color: COLORS.textPrimary, fontSize: 13, fontWeight: "800", marginBottom: 2 },
  toastMessage: { color: COLORS.textPrimary, fontSize: 12, lineHeight: 17 },
  toastClose: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  modalBackdrop: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(51, 39, 49, 0.42)", padding: SPACING.lg },
  modalCard: { width: "100%", maxWidth: 420, backgroundColor: COLORS.surface, borderRadius: RADII.lg, borderWidth: 1, borderColor: COLORS.border, padding: SPACING.xl, alignItems: "center", boxShadow: "0 18px 50px rgba(51, 39, 49, 0.22)", elevation: 12 },
  modalIcon: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.surfaceMuted, marginBottom: SPACING.md },
  modalIconDanger: { backgroundColor: "#FFF0EF" },
  modalTitle: { color: COLORS.berry, fontSize: 20, lineHeight: 26, fontWeight: "800", textAlign: "center" },
  modalMessage: { width: "100%", color: COLORS.textSecondary, fontSize: 14, lineHeight: 21, textAlign: "center", marginTop: SPACING.sm },
  modalActions: { width: "100%", flexDirection: "row", gap: SPACING.md, marginTop: SPACING.xl },
  modalCancel: { flex: 1 },
  modalConfirm: { flex: 1 },
});
