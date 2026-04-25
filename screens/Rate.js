// screens/Rate.js
import React from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, TouchableOpacity, TextInput, useWindowDimensions } from "react-native";

const C = {
  BLUE: "#1E5EFF",
  INK: "#0B2A6F",
  BG: "#F3F7FF",
  BORDER: "rgba(11,42,111,0.14)",
  MUTED: "rgba(11,42,111,0.62)",
  CARD: "#FFFFFF",
};

export default function Rate({ jobId, toId, getUserById, onBack, onSubmit, onLogout }) {
  const { width } = useWindowDimensions();
  const pad = width < 360 ? 14 : width < 420 ? 18 : 22;
  const maxW = 560;

  const toUser = getUserById(toId);

  const [stars, setStars] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [error, setError] = React.useState("");

  function submit() {
    setError("");
    const res = onSubmit(stars, comment);
    if (!res?.ok) return setError(res?.error || "No se pudo guardar la calificación.");
    onBack();
  }

  return (
    <View style={[styles.page, { paddingHorizontal: pad }]}>
      <View style={[styles.wrap, { maxWidth: maxW, alignSelf: "center" }]}>
        <View style={styles.top}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.9}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Calificar</Text>
            <Text style={styles.sub}>
              A: <Text style={styles.bold}>{toUser?.name || "—"}</Text>
            </Text>
          </View>

          <TouchableOpacity style={styles.logout} onPress={onLogout} activeOpacity={0.9}>
            <Text style={styles.logoutText}>Salir</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.h2}>Estrellas</Text>

          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((n) => {
              const on = n <= stars;
              return (
                <TouchableOpacity
                  key={n}
                  style={[styles.starBtn, on && styles.starBtnOn]}
                  onPress={() => setStars(n)}
                  activeOpacity={0.9}
                >
                  <Text style={[styles.starText, on && styles.starTextOn]}>{n}★</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.h2, { marginTop: 12 }]}>Comentario (opcional)</Text>
          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Ej: puntual, buen trabajo…"
            placeholderTextColor="rgba(11,42,111,0.40)"
            style={[styles.input, { minHeight: 96, textAlignVertical: "top" }]}
            multiline
          />

          {!!error && <Text style={styles.error}>{error}</Text>}

          <TouchableOpacity style={styles.primaryBtn} onPress={submit} activeOpacity={0.9}>
            <Text style={styles.primaryText}>Guardar</Text>
          </TouchableOpacity>

          <Text style={styles.hint}>Trabajo: {jobId}</Text>
        </View>
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.BG, paddingTop: 52 },
  wrap: { width: "100%" },

  top: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(30,94,255,0.25)",
    backgroundColor: "rgba(30,94,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  backText: { fontSize: 20, fontWeight: "900", color: C.INK },

  title: { fontSize: 24, fontWeight: "900", color: C.INK },
  sub: { marginTop: 2, color: C.MUTED, fontWeight: "800" },
  bold: { fontWeight: "900", color: C.INK },

  logout: {
    backgroundColor: "rgba(30,94,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(30,94,255,0.25)",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  logoutText: { fontWeight: "900", color: C.INK },

  card: { backgroundColor: C.CARD, borderWidth: 1, borderColor: C.BORDER, borderRadius: 18, padding: 14 },
  h2: { fontSize: 16, fontWeight: "900", color: C.INK, marginBottom: 8 },

  starRow: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  starBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.BORDER,
    backgroundColor: "rgba(30,94,255,0.035)",
  },
  starBtnOn: { backgroundColor: C.BLUE, borderColor: C.BLUE },
  starText: { fontWeight: "900", color: C.INK, opacity: 0.85 },
  starTextOn: { color: "#fff", opacity: 1 },

  input: {
    borderWidth: 1,
    borderColor: C.BORDER,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: C.INK,
    backgroundColor: "rgba(30,94,255,0.035)",
  },

  primaryBtn: { marginTop: 14, backgroundColor: C.BLUE, borderRadius: 14, paddingVertical: 12, alignItems: "center" },
  primaryText: { color: "#fff", fontWeight: "900", fontSize: 16 },

  error: { marginTop: 10, color: "#B00020", fontWeight: "900" },
  hint: { marginTop: 10, color: "rgba(11,42,111,0.55)", fontWeight: "800" },
});
