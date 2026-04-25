// screens/Register.js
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
  Image,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

const C = {
  // ===== Dark mode palette (match Login) =====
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

export default function Register({ registerUser, goLogin, onRegistered }) {
  const { width, height } = useWindowDimensions();

  const pad = width < 360 ? 14 : width < 420 ? 18 : 22;
  const maxW = 560;
  const topPad = Math.max(14, Math.round(height * 0.065));

  const isSmall = width < 360;
  const fontBrand = isSmall ? 34 : width < 420 ? 38 : 40;

  const [role, setRole] = React.useState("usuario");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  const [service, setService] = React.useState("");
  const [zone, setZone] = React.useState("");

  const [photo, setPhoto] = React.useState(null);
  const [error, setError] = React.useState("");

  async function pickPhoto() {
    setError("");
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return setError("Necesito permiso para acceder a tu galería.");

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (!res.canceled && res.assets?.[0]?.uri) {
      setPhoto(res.assets[0].uri);
    }
  }

  function submit() {
    setError("");

    const n = (name || "").trim();
    const e = (email || "").trim().toLowerCase();
    const p = password || "";

    if (!n || !e || !p) return setError("Completá nombre, email y contraseña.");

    if (role === "trabajador") {
      const s = (service || "").trim();
      const z = (zone || "").trim();
      if (!s || !z) return setError("Como trabajador, completá servicio y zona.");

      const res = registerUser({
        role,
        name: n,
        email: e,
        password: p,
        service: s,
        zone: z,
        photos: photo ? [photo] : [],
      });

      if (!res.ok) return setError(res.error);
      onRegistered(res.user);
      return;
    }

    const res = registerUser({ role, name: n, email: e, password: p });
    if (!res.ok) return setError(res.error);
    onRegistered(res.user);
  }

  const isUsuario = role === "usuario";

  return (
    <View style={[styles.page, { paddingHorizontal: pad }]}>
      <Blob style={styles.blobTL} />
      <Blob style={styles.blobTR} />
      <Blob style={styles.blobBL} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, width: "100%" }}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingBottom: 56 }}>
          <View style={[styles.center, { paddingTop: topPad }]}>
            <View style={[styles.stack, { maxWidth: maxW }]}>
              <View style={styles.hero}>
                <Text style={[styles.brand, { fontSize: fontBrand }]}>Prestify</Text>
                <Text style={styles.sub}>Creá tu cuenta</Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.title}>Elegí tu rol</Text>

                <View style={styles.segmentWrap}>
                  <TouchableOpacity
                    onPress={() => setRole("usuario")}
                    activeOpacity={0.9}
                    style={[styles.segmentBtn, isUsuario && styles.segmentBtnOn]}
                  >
                    <Text style={[styles.segmentText, isUsuario && styles.segmentTextOn]}>Usuario</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setRole("trabajador")}
                    activeOpacity={0.9}
                    style={[styles.segmentBtn, !isUsuario && styles.segmentBtnOn]}
                  >
                    <Text style={[styles.segmentText, !isUsuario && styles.segmentTextOn]}>Trabajador</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.roleHintBox}>
                  <Text style={styles.roleHintTitle}>{isUsuario ? "Usuario" : "Trabajador"}</Text>
                  <Text style={styles.roleHintDesc}>
                    {isUsuario
                      ? "Pedís un servicio (plomero, electricista, etc.)."
                      : "Ofrecés servicios y recibís solicitudes de clientes."}
                  </Text>
                </View>

                <Text style={styles.label}>Nombre</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Tu nombre"
                  placeholderTextColor="rgba(234,240,255,0.45)"
                  style={styles.input}
                  returnKeyType="next"
                />

                <Text style={styles.label}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="tu@email.com"
                  placeholderTextColor="rgba(234,240,255,0.45)"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                  returnKeyType="next"
                />

                <Text style={styles.label}>Contraseña</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••"
                  placeholderTextColor="rgba(234,240,255,0.45)"
                  secureTextEntry
                  style={styles.input}
                  returnKeyType="done"
                />

                {!isUsuario && (
                  <View style={styles.workerUltra}>
                    <View style={styles.workerRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.workerCap}>Servicio</Text>
                        <TextInput
                          value={service}
                          onChangeText={setService}
                          placeholder="Plomería…"
                          placeholderTextColor="rgba(234,240,255,0.42)"
                          style={styles.workerInputUltra}
                        />
                      </View>

                      <View style={{ width: 10 }} />

                      <View style={{ flex: 1 }}>
                        <Text style={styles.workerCap}>Zona</Text>
                        <TextInput
                          value={zone}
                          onChangeText={setZone}
                          placeholder="Centro"
                          placeholderTextColor="rgba(234,240,255,0.42)"
                          style={styles.workerInputUltra}
                        />
                      </View>
                    </View>

                    <View style={styles.photoLine}>
                      <Text style={styles.workerCap}>Foto</Text>

                      <TouchableOpacity style={styles.photoMiniBtn} onPress={pickPhoto} activeOpacity={0.9}>
                        <Text style={styles.photoMiniText}>{photo ? "Cambiar" : "Subir"}</Text>
                      </TouchableOpacity>

                      {photo ? (
                        <Image source={{ uri: photo }} style={styles.photoMiniThumb} />
                      ) : (
                        <Text style={styles.photoMiniMuted}>Opcional</Text>
                      )}
                    </View>
                  </View>
                )}

                {!!error && <Text style={styles.error}>{error}</Text>}

                <TouchableOpacity style={styles.primaryBtn} onPress={submit} activeOpacity={0.9}>
                  <Text style={styles.primaryText}>Crear cuenta</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.linkBtn} onPress={goLogin} activeOpacity={0.8}>
                  <Text style={styles.linkText}>Volver a login</Text>
                </TouchableOpacity>
              </View>

              <View style={{ height: 10 }} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.BG },

  center: { flex: 1, alignItems: "center" },
  stack: { width: "100%", alignSelf: "center" },

  hero: { marginBottom: 14, alignItems: "center" },
  brand: { fontWeight: "900", color: C.INK, letterSpacing: 0.2 },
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

  title: { fontSize: 20, fontWeight: "900", color: C.INK, marginBottom: 10, textAlign: "center" },

  segmentWrap: {
    flexDirection: "row",
    backgroundColor: "rgba(125, 179, 255, 0.08)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.10)",
    padding: 4,
    marginBottom: 10,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentBtnOn: {
    backgroundColor: C.BLUE_D,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 7 },
    elevation: 2,
  },
  segmentText: { fontWeight: "900", color: C.INK, opacity: 0.9 },
  segmentTextOn: { color: "#fff", opacity: 1 },

  roleHintBox: {
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.10)",
    backgroundColor: "rgba(125, 179, 255, 0.08)",
    padding: 12,
    borderRadius: 16,
    marginBottom: 6,
  },
  roleHintTitle: { fontWeight: "900", color: C.INK, marginBottom: 4 },
  roleHintDesc: { fontWeight: "800", color: C.MUTED, lineHeight: 18 },

  label: { marginTop: 12, marginBottom: 6, fontWeight: "900", color: C.INK, opacity: 0.92 },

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

  workerUltra: {
    marginTop: 6,
    paddingTop: 2,
    paddingBottom: 2,
  },
  workerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 2,
  },
  workerCap: {
    fontSize: 12,
    fontWeight: "900",
    color: C.INK,
    opacity: 0.9,
    marginBottom: 4,
    marginTop: 6,
  },
  workerInputUltra: {
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.10)",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 14,
    color: C.INK,
    backgroundColor: "rgba(125, 179, 255, 0.08)",
  },

  photoLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
  },
  photoMiniBtn: {
    marginTop: 2,
    borderWidth: 1,
    borderColor: "rgba(127,179,255,0.26)",
    backgroundColor: "rgba(127,179,255,0.10)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  photoMiniText: { fontWeight: "900", color: C.INK, fontSize: 12 },
  photoMiniThumb: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
  },
  photoMiniMuted: { marginTop: 2, fontWeight: "900", color: C.MUTED, fontSize: 12 },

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

  blobBase: { position: "absolute", borderRadius: 9999, opacity: 0.14 },
  blobTL: { width: 220, height: 220, left: -90, top: -60, backgroundColor: C.ACCENT_2 },
  blobTR: { width: 180, height: 180, right: -70, top: 30, backgroundColor: C.ACCENT_1 },
  blobBL: { width: 240, height: 240, left: -110, bottom: -90, backgroundColor: C.ACCENT_3 },
});
