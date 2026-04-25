// screens/JobDetail.js (DARK + RESPONSIVE + SAFE AREA)
import React from "react";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  Image,
  Modal,
  Platform,
  SafeAreaView,
  StatusBar as RNStatusBar,
} from "react-native";

const C = {
  BG: "#070B16",
  SURFACE: "#0B1224",
  SURFACE_2: "#0D1730",
  INK: "#EAF0FF",
  MUTED: "rgba(234,240,255,0.68)",
  MUTED_2: "rgba(234,240,255,0.52)",
  BORDER: "rgba(234,240,255,0.10)",

  BLUE_D: "#3B82F6",
  PURPLE: "#7C5CFF",
  YELLOW: "#FFC857",
  GREEN: "#BFEA6A",
  RED: "#FF6B6B",

  ERROR: "#FF5A6A",
};

export default function JobDetail(props) {
  const {
    session,
    jobs,
    getUserById,
    ratingLabel,
    jobId,
    onBack,
    onAcceptJob,
    onDoneJob,
    onOpenChat,
    onOpenRate,
    hasRated,
    onLogout,
  } = props;

  const { width, height } = useWindowDimensions();
  const isXS = width < 360;
  const isSM = width >= 360 && width < 420;

  const TOP = Platform.OS === "android" ? (RNStatusBar.currentHeight || 0) : 0;
  const pad = isXS ? 12 : isSM ? 16 : 22;
  const maxW = 920;

  const LIST_BOTTOM = Math.max(120, Math.round(height * 0.14));
  const VIEWER_H = Math.max(360, Math.round(height * 0.70));

  const job = (jobs || []).find((j) => j.id === jobId) || null;

  const [viewerOpen, setViewerOpen] = React.useState(false);
  const [viewerUri, setViewerUri] = React.useState(null);

  function openViewer(uri) {
    setViewerUri(uri);
    setViewerOpen(true);
  }

  if (!job) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={[styles.page, { paddingHorizontal: pad, paddingTop: TOP + 8 }]}>
          <View style={[styles.wrap, { maxWidth: maxW, alignSelf: "center" }]}>
            <TopRow title="Trabajo" onBack={onBack} onLogout={onLogout} compact={isXS} />
            <Text style={styles.empty}>No se encontró el trabajo.</Text>
            <TouchableOpacity style={[styles.ghostBtn, isXS && styles.btnFull]} onPress={onBack} activeOpacity={0.9}>
              <Text style={styles.ghostText}>Volver</Text>
            </TouchableOpacity>
          </View>
          <ExpoStatusBar style="light" />
        </View>
      </SafeAreaView>
    );
  }

  const client = getUserById?.(job.clientId);
  const pro = getUserById?.(job.proId);

  const isClient = session?.id === job.clientId;
  const isPro = session?.id === job.proId;

  const toRateId = isClient ? pro?.id : client?.id;
  const alreadyRated = hasRated ? hasRated(job.id, session?.id) : false;

  const stageTint = stageColor(job.status);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.page, { paddingHorizontal: pad, paddingTop: TOP + 8 }]}>
        <View style={[styles.wrap, { maxWidth: maxW, alignSelf: "center" }]}>
          <TopRow title="Trabajo" onBack={onBack} onLogout={onLogout} compact={isXS} />

          <ScrollView
            contentContainerStyle={{ paddingBottom: LIST_BOTTOM }}
            showsVerticalScrollIndicator={false}
          >
            {/* HERO */}
            <View style={styles.hero}>
              <View style={[styles.heroGlow, { backgroundColor: stageGlow(job.status) }]} />
              <View style={styles.heroTop}>
                <View style={styles.heroIcon}>
                  <Text style={styles.heroIconText}>{(job.service || "P").slice(0, 1).toUpperCase()}</Text>
                </View>

                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.heroTitle, isXS && styles.heroTitleXS]} numberOfLines={2}>
                    {job.title}
                  </Text>
                  <Text style={styles.heroSub} numberOfLines={1}>
                    {job.service} · {job.zone}
                  </Text>
                </View>

                <StatusPill status={job.status} />
              </View>
            </View>

            {/* Detalle */}
            <StageCard stage="Detalle" title="Descripción" tint={C.PURPLE} compact={isXS}>
              <Text style={styles.desc}>{job.desc}</Text>

              {Array.isArray(job.photos) && job.photos.length > 0 && (
                <>
                  <Text style={styles.sectionSmall}>Fotos</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                    {job.photos.map((uri) => (
                      <TouchableOpacity key={uri} activeOpacity={0.9} onPress={() => openViewer(uri)}>
                        <Image source={{ uri }} style={[styles.thumb, isXS && styles.thumbXS]} />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                  <Text style={styles.tinyHint}>Tocá una foto para verla en grande.</Text>
                </>
              )}
            </StageCard>

            {/* Participantes */}
            <StageCard stage="Participantes" title="Cliente y profesional" tint={C.YELLOW} compact={isXS}>
              <InfoRow label="Cliente" value={client?.name || "—"} />
              <InfoRow label="Profesional" value={pro?.name || "—"} />
              <InfoRow label="Reputación" value={ratingLabel ? String(ratingLabel(pro)) : "—"} />
            </StageCard>

            {/* Acciones */}
            <View style={styles.actionsWrap}>
              <TouchableOpacity style={[styles.primaryBtn, isXS && styles.btnFull]} onPress={() => onOpenChat(job.id)} activeOpacity={0.92}>
                <Text style={styles.primaryText}>Abrir chat</Text>
              </TouchableOpacity>

              {isPro && job.status === "open" && (
                <TouchableOpacity style={[styles.primaryBtn, isXS && styles.btnFull]} onPress={() => onAcceptJob(job.id)} activeOpacity={0.92}>
                  <Text style={styles.primaryText}>Aceptar trabajo</Text>
                </TouchableOpacity>
              )}

              {isPro && job.status === "accepted" && (
                <TouchableOpacity style={[styles.primaryBtn, isXS && styles.btnFull]} onPress={() => onDoneJob(job.id)} activeOpacity={0.92}>
                  <Text style={styles.primaryText}>Marcar como terminado</Text>
                </TouchableOpacity>
              )}

              {job.status === "done" && toRateId && (
                <View style={styles.cardSurface}>
                  <Text style={styles.sectionLabel}>Calificación</Text>

                  {alreadyRated ? (
                    <Text style={styles.ok}>Ya calificaste este trabajo.</Text>
                  ) : (
                    <TouchableOpacity
                      style={[styles.primaryBtn, { marginTop: 10 }, isXS && styles.btnFull]}
                      onPress={() => onOpenRate(job.id, toRateId)}
                      activeOpacity={0.92}
                    >
                      <Text style={styles.primaryText}>{isClient ? "Calificar profesional" : "Calificar cliente"}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {!isClient && !isPro ? <Text style={styles.empty}>No sos parte de este trabajo.</Text> : null}
            </View>

            {/* pequeño “status” visual */}
            <View style={[styles.statusBar, { borderColor: "rgba(234,240,255,0.10)" }]}>
              <View style={[styles.statusDot, { backgroundColor: stageTint }]} />
              <Text style={styles.statusBarText}>Estado: {statusLabel(job.status)}</Text>
            </View>
          </ScrollView>
        </View>

        {/* Viewer */}
        <Modal visible={viewerOpen} transparent animationType="fade" onRequestClose={() => setViewerOpen(false)}>
          <View style={styles.viewerOverlay}>
            <TouchableOpacity style={styles.viewerClose} onPress={() => setViewerOpen(false)} activeOpacity={0.9}>
              <Text style={styles.viewerCloseText}>✕</Text>
            </TouchableOpacity>

            <View style={styles.viewerCard}>
              {viewerUri ? (
                <Image source={{ uri: viewerUri }} style={{ width: "100%", height: VIEWER_H }} resizeMode="contain" />
              ) : null}
            </View>
          </View>
        </Modal>

        <ExpoStatusBar style="light" />
      </View>
    </SafeAreaView>
  );
}

/* =========================
   TOP
========================= */
function TopRow({ title, onBack, onLogout, compact }) {
  return (
    <View style={[styles.top, compact && styles.topCompact]}>
      <TouchableOpacity style={[styles.backBtn, compact && styles.backBtnCompact]} onPress={onBack} activeOpacity={0.9}>
        <Text style={styles.backText}>←</Text>
      </TouchableOpacity>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.title, compact && styles.titleCompact]} numberOfLines={1}>
          {title}
        </Text>
        <Text style={[styles.sub, compact && styles.subCompact]} numberOfLines={1}>
          Detalle del trabajo
        </Text>
      </View>

      <TouchableOpacity style={[styles.logoutPill, compact && styles.logoutPillCompact]} onPress={onLogout} activeOpacity={0.9}>
        <Text style={[styles.logoutText, compact && styles.logoutTextCompact]}>Salir</Text>
      </TouchableOpacity>
    </View>
  );
}

/* =========================
   STAGE CARD
========================= */
function StageCard({ stage, title, tint, compact, children }) {
  return (
    <View style={styles.stageCard}>
      <View style={styles.stageTop}>
        <View style={[styles.stageBadge, { borderColor: tint, backgroundColor: "rgba(255,255,255,0.06)" }]}>
          <Text style={styles.stageBadgeText}>{stage}</Text>
        </View>

        <Text style={[styles.stageTitle, compact && styles.stageTitleCompact]} numberOfLines={1}>
          {title}
        </Text>

        <View style={{ flex: 1 }} />
        <View style={[styles.arrowCircle, { borderColor: "rgba(234,240,255,0.12)" }]}>
          <Text style={styles.arrowText}>↗</Text>
        </View>
      </View>

      <View style={{ marginTop: 12 }}>{children}</View>
    </View>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function StatusPill({ status }) {
  const label = statusLabel(status);
  const dot = stageColor(status);

  return (
    <View style={styles.statusPill}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <Text style={styles.statusText}>{label}</Text>
    </View>
  );
}

function statusLabel(s) {
  return s === "open" ? "Pendiente" : s === "accepted" ? "Aceptado" : s === "done" ? "Terminado" : String(s || "—");
}

function stageColor(status) {
  if (status === "open") return C.PURPLE;
  if (status === "accepted") return C.YELLOW;
  if (status === "done") return C.GREEN;
  return C.BLUE_D;
}

function stageGlow(status) {
  if (status === "open") return "rgba(124,92,255,0.28)";
  if (status === "accepted") return "rgba(255,200,87,0.24)";
  if (status === "done") return "rgba(191,234,106,0.22)";
  return "rgba(59,130,246,0.22)";
}

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.BG },
  page: { flex: 1, backgroundColor: C.BG },
  wrap: { width: "100%" },

  top: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  topCompact: { marginBottom: 10 },

  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: "rgba(234,240,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  backBtnCompact: { width: 40, height: 40, borderRadius: 14 },
  backText: { fontSize: 20, fontWeight: "900", color: C.INK },

  title: { fontSize: 26, fontWeight: "900", color: C.INK },
  titleCompact: { fontSize: 22 },
  sub: { marginTop: 2, color: C.MUTED, fontWeight: "800" },
  subCompact: { fontSize: 12 },

  logoutPill: {
    backgroundColor: "rgba(234,240,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  logoutPillCompact: { paddingVertical: 9, paddingHorizontal: 12 },
  logoutText: { fontWeight: "900", color: C.INK },
  logoutTextCompact: { fontSize: 13 },

  hero: {
    borderRadius: 26,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: C.SURFACE,
    overflow: "hidden",
    marginBottom: 10,
  },
  heroGlow: {
    position: "absolute",
    top: -120,
    right: -120,
    width: 240,
    height: 240,
    borderRadius: 999,
  },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 10 },

  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 18,
    backgroundColor: "rgba(234,240,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroIconText: { color: C.INK, fontWeight: "900", fontSize: 16 },

  heroTitle: { fontSize: 20, fontWeight: "900", color: C.INK },
  heroTitleXS: { fontSize: 18 },
  heroSub: { marginTop: 4, color: C.MUTED, fontWeight: "800" },

  stageCard: {
    borderRadius: 26,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: C.SURFACE,
  },
  stageTop: { flexDirection: "row", alignItems: "center", gap: 10 },

  stageBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  stageBadgeText: { color: C.INK, fontWeight: "900", fontSize: 12 },

  stageTitle: { color: C.INK, fontWeight: "900", fontSize: 16 },
  stageTitleCompact: { fontSize: 15 },

  arrowCircle: {
    width: 38,
    height: 38,
    borderRadius: 16,
    backgroundColor: "rgba(234,240,255,0.06)",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: { color: C.INK, fontWeight: "900", fontSize: 16, opacity: 0.9 },

  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: "rgba(234,240,255,0.06)",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 99 },
  statusText: { fontWeight: "900", fontSize: 12, color: C.INK },

  desc: { color: C.INK, opacity: 0.92, fontWeight: "800", lineHeight: 20 },

  sectionSmall: { marginTop: 12, fontWeight: "900", color: C.INK, opacity: 0.92 },

  infoRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  infoLabel: { width: 96, color: C.MUTED_2, fontWeight: "900" },
  infoValue: { flex: 1, color: C.INK, fontWeight: "900" },

  actionsWrap: { marginTop: 10 },

  primaryBtn: {
    marginTop: 12,
    backgroundColor: C.BLUE_D,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontWeight: "900", fontSize: 15 },

  cardSurface: {
    marginTop: 12,
    backgroundColor: C.SURFACE,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    borderRadius: 22,
    padding: 14,
  },
  sectionLabel: { fontSize: 15, fontWeight: "900", color: C.INK, marginBottom: 6 },

  ok: { marginTop: 8, color: C.MUTED, fontWeight: "900" },

  ghostBtn: {
    marginTop: 12,
    backgroundColor: "rgba(234,240,255,0.06)",
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
  },
  ghostText: { color: C.INK, fontWeight: "900", fontSize: 15 },

  btnFull: { width: "100%" },

  empty: { marginTop: 10, color: C.MUTED, fontWeight: "900" },

  thumb: {
    width: 78,
    height: 78,
    borderRadius: 18,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.14)",
    backgroundColor: "rgba(234,240,255,0.06)",
  },
  thumbXS: { width: 70, height: 70, borderRadius: 16 },

  tinyHint: { marginTop: 8, color: C.MUTED_2, fontWeight: "800" },

  statusBar: {
    marginTop: 14,
    borderWidth: 1,
    backgroundColor: C.SURFACE,
    borderRadius: 18,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statusDot: { width: 10, height: 10, borderRadius: 99 },
  statusBarText: { color: C.MUTED, fontWeight: "900" },

  viewerOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.78)", justifyContent: "center", padding: 16 },
  viewerCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderRadius: 18,
    padding: 10,
  },
  viewerClose: {
    position: "absolute",
    top: 60,
    right: 18,
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  viewerCloseText: { color: "#fff", fontWeight: "900", fontSize: 16 },
});
