// screens/Chat.js
import React from "react";
import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";

const C = {
  BLUE: "#1E5EFF",
  INK: "#0B2A6F",
  BG: "#F3F7FF",
  BORDER: "rgba(11,42,111,0.14)",
  MUTED: "rgba(11,42,111,0.62)",
  CARD: "#FFFFFF",
};

export default function Chat({ session, jobs, messages, jobId, getUserById, onBack, onSend, onLogout }) {
  const { width } = useWindowDimensions();
  const pad = width < 360 ? 14 : width < 420 ? 18 : 22;
  const maxW = 760;

  const job = (jobs || []).find((j) => j.id === jobId) || null;
  const client = job ? getUserById(job.clientId) : null;
  const pro = job ? getUserById(job.proId) : null;

  const [text, setText] = React.useState("");

  const thread = (messages || [])
    .filter((m) => m.jobId === jobId)
    .slice()
    .sort((a, b) => a.at - b.at);

  function send() {
    const t = (text || "").trim();
    if (!t) return;
    onSend(t);
    setText("");
  }

  return (
    <View style={[styles.page, { paddingHorizontal: pad }]}>
      <View style={[styles.wrap, { maxWidth: maxW, alignSelf: "center" }]}>
        <View style={styles.top}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.9}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Chat</Text>
            <Text style={styles.sub}>
              {client?.name || "—"} ↔ {pro?.name || "—"}
            </Text>
          </View>

          <TouchableOpacity style={styles.logout} onPress={onLogout} activeOpacity={0.9}>
            <Text style={styles.logoutText}>Salir</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <FlatList
            data={thread}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 12 }}
            renderItem={({ item }) => {
              const mine = item.fromId === session?.id;
              const from = getUserById(item.fromId);

              return (
                <View style={[styles.bubble, mine ? styles.mine : styles.other]}>
                  {!mine && <Text style={styles.bubbleName}>{from?.name || "—"}</Text>}
                  <Text style={[styles.bubbleText, mine && { color: "#fff" }]}>{item.text}</Text>
                  <Text style={[styles.bubbleTime, mine && { color: "rgba(255,255,255,0.85)" }]}>
                    {formatTime(item.at)}
                  </Text>
                </View>
              );
            }}
            ListEmptyComponent={<Text style={styles.empty}>Todavía no hay mensajes.</Text>}
          />
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={styles.sendRow}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Escribí un mensaje…"
              placeholderTextColor="rgba(11,42,111,0.40)"
              style={styles.input}
              multiline
            />
            <TouchableOpacity style={styles.sendBtn} onPress={send} activeOpacity={0.9}>
              <Text style={styles.sendText}>Enviar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

function formatTime(ts) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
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

  logout: {
    backgroundColor: "rgba(30,94,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(30,94,255,0.25)",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  logoutText: { fontWeight: "900", color: C.INK },

  card: { flex: 1, backgroundColor: C.CARD, borderWidth: 1, borderColor: C.BORDER, borderRadius: 18, padding: 12 },

  bubble: { maxWidth: "86%", borderRadius: 16, padding: 10, marginTop: 10, borderWidth: 1 },
  mine: { alignSelf: "flex-end", backgroundColor: C.BLUE, borderColor: C.BLUE },
  other: { alignSelf: "flex-start", backgroundColor: "rgba(30,94,255,0.06)", borderColor: "rgba(30,94,255,0.16)" },

  bubbleName: { fontWeight: "900", color: C.INK, marginBottom: 4 },
  bubbleText: { color: C.INK, fontWeight: "800", lineHeight: 19 },
  bubbleTime: { marginTop: 6, fontWeight: "800", color: "rgba(11,42,111,0.60)", fontSize: 12 },

  empty: { marginTop: 10, color: C.MUTED, fontWeight: "800" },

  sendRow: { flexDirection: "row", gap: 10, marginTop: 12, alignItems: "flex-end" },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: C.BORDER,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: C.INK,
    backgroundColor: "#fff",
    maxHeight: 120,
  },
  sendBtn: { backgroundColor: C.BLUE, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14 },
  sendText: { color: "#fff", fontWeight: "900" },
});
