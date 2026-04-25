// screens/Login.js
import React from "react";
import { StatusBar } from "expo-status-bar";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";

const C = {
  // ===== Dark mode palette =====
  BG: "#070B16",
  INK: "#EAF0FF",
  CARD: "#0B1224",
  BORDER: "rgba(234,240,255,0.10)",
  MUTED: "rgba(234,240,255,0.68)",

  BLUE: "#7FB3FF",
  BLUE_D: "#3B82F6",
  BLUE_SOFT: "rgba(125, 179, 255, 0.10)",

  ACCENT_1: "#2E6BFF",
  ACCENT_2: "#6AA8FF",
  ACCENT_3: "#8BD3FF",

  ERROR: "#FF5A6A",
};

function Blob({ style }) {
  return <View style={[styles.blobBase, style]} />;
}

export default function Login({ users, onLoginSuccess, goRegister }) {
  const { width, height } = useWindowDimensions();
  const pad = width < 360 ? 14 : width < 420 ? 18 : 22;
  const maxW = 560;

  // centro visual: un poco arriba del medio queda mejor
  const topPad = Math.max(16, Math.round(height * 0.10));

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");

  function submit() {
    setError("");
    const e = String(email || "").trim().toLowerCase();
    const p = String(password || "");

    if (!e || !p) return setError("Completá email y contraseña.");

    const u = (users || []).find((x) => String(x.email || "").toLowerCase() === e);
    if (!u) return setError("No existe una cuenta con ese email.");
    if (String(u.password || "") !== p) return setError("Contraseña incorrecta.");

    onLoginSuccess(u);
  }

  return (
    <View style={[styles.page, { paddingHorizontal: pad }]}>
      {/* Decorative blobs */}
      <Blob style={styles.blobTL} />
      <Blob style={styles.blobTR} />
      <Blob style={styles.blobBR} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, width: "100%" }}
      >
        <View style={[styles.center, { paddingTop: topPad }]}>
          <View style={[styles.stack, { maxWidth: maxW }]}>
            <View style={styles.hero}>
              <Text style={styles.brand}>Prestify</Text>
              <Text style={styles.sub}>Iniciá sesión para continuar</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.title}>Iniciar sesión</Text>

              <Text style={styles.label}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="tu@email.com"
                placeholderTextColor="rgba(234,240,255,0.45)"
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />

              <Text style={styles.label}>Contraseña</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••"
                placeholderTextColor="rgba(234,240,255,0.45)"
                secureTextEntry
                style={styles.input}
              />

              {!!error && <Text style={styles.error}>{error}</Text>}

              <TouchableOpacity style={styles.primaryBtn} onPress={submit} activeOpacity={0.9}>
                <Text style={styles.primaryText}>Entrar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.linkBtn} onPress={goRegister} activeOpacity={0.8}>
                <Text style={styles.linkText}>Crear cuenta</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.BG },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stack: { width: "100%", alignSelf: "center" },

  hero: { marginBottom: 14, alignItems: "center" },
  brand: { fontSize: 40, fontWeight: "900", color: C.INK, letterSpacing: 0.2 },
  sub: { marginTop: 6, color: C.MUTED, fontWeight: "800", textAlign: "center" },

  card: {
    backgroundColor: C.CARD,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.BORDER,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },

  title: { fontSize: 22, fontWeight: "900", color: C.INK, marginBottom: 10 },
  label: { marginTop: 10, marginBottom: 6, fontWeight: "900", color: C.INK, opacity: 0.92 },

  input: {
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: C.INK,
    backgroundColor: C.BLUE_SOFT,
  },

  error: { marginTop: 10, fontWeight: "900", color: C.ERROR },

  primaryBtn: {
    marginTop: 14,
    backgroundColor: C.BLUE_D,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontWeight: "900", fontSize: 16 },

  linkBtn: { marginTop: 12, alignItems: "center" },
  linkText: { color: C.BLUE, fontWeight: "900", fontSize: 15 },

  blobBase: { position: "absolute", borderRadius: 9999, opacity: 0.18 },
  blobTL: { width: 220, height: 220, left: -90, top: -60, backgroundColor: C.ACCENT_2 },
  blobTR: { width: 180, height: 180, right: -70, top: 30, backgroundColor: C.ACCENT_1 },
  blobBR: { width: 240, height: 240, right: -100, bottom: -90, backgroundColor: C.ACCENT_3 },
});
