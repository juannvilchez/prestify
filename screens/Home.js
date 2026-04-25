// screens/Home.js (SAFE AREA + RESPONSIVE FIX)
import React from "react";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  useWindowDimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar as RNStatusBar, // ✅ para currentHeight en Android
} from "react-native";
import * as ImagePicker from "expo-image-picker";

/* =========================
   THEME (Dark / “wow”)
========================= */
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
  GREEN: "#BFEA6A",
  YELLOW: "#FFC857",
  RED: "#FF6B6B",

  ERROR: "#FF5A6A",
};

export default function Home(props) {
  const { session } = props;
  const isWorker = session?.role === "trabajador";
  return isWorker ? <HomeWorker {...props} /> : <HomeUser {...props} />;
}

/* =========================
   TOP BAR
========================= */
function TopBar({ title, subtitle, onLogout, rightHint, compact }) {
  const initials = (subtitle || title || "P").trim().slice(0, 1).toUpperCase();

  return (
    <View style={[styles.top, compact && styles.topCompact]}>
      <View style={[styles.avatar, compact && styles.avatarCompact]}>
        <Text style={[styles.avatarText, compact && styles.avatarTextCompact]}>{initials}</Text>
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.topTitle, compact && styles.topTitleCompact]} numberOfLines={1}>
          {title}
        </Text>
        {!!subtitle && (
          <Text style={[styles.topSub, compact && styles.topSubCompact]} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>

      {!!rightHint && !compact && (
        <View style={styles.hintPill}>
          <Text style={styles.hintPillText}>{rightHint}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.logoutPill, compact && styles.logoutPillCompact]}
        onPress={onLogout}
        activeOpacity={0.9}
      >
        <Text style={[styles.logoutText, compact && styles.logoutTextCompact]}>Salir</Text>
      </TouchableOpacity>
    </View>
  );
}

/* =========================
   HOME USUARIO
========================= */
function HomeUser({ session, users, jobs, ratingLabel, onLogout, onCreateJob, onOpenJob }) {
  const { width, height } = useWindowDimensions();

  // breakpoints
  const isXS = width < 360;
  const isSM = width >= 360 && width < 420;

  // ✅ padding real para Android statusbar + borde superior
  const TOP = Platform.OS === "android" ? (RNStatusBar.currentHeight || 0) : 0;

  // paddings responsive
  const pad = isXS ? 12 : isSM ? 16 : 22;
  const maxW = 920;

  // ✅ padding bottom para que NO tape la barra inferior / gesture
  const LIST_BOTTOM = Math.max(120, Math.round(height * 0.14));

  // typography
  const H1 = isXS ? 22 : isSM ? 26 : 28;
  const HERO_PAD = isXS ? 14 : 18;

  const [q, setQ] = React.useState("");
  const [zone, setZone] = React.useState("");

  const [createOpen, setCreateOpen] = React.useState(false);
  const [selectedWorker, setSelectedWorker] = React.useState(null);
  const [title, setTitle] = React.useState("");
  const [desc, setDesc] = React.useState("");
  const [err, setErr] = React.useState("");
  const [jobPhotos, setJobPhotos] = React.useState([]);

  const workers = (users || []).filter((u) => u.role === "trabajador");

  const filtered = workers.filter((w) => {
    const qq = (q || "").trim().toLowerCase();
    const zz = (zone || "").trim().toLowerCase();

    const okQ =
      !qq ||
      String(w.service || "").toLowerCase().includes(qq) ||
      String(w.name || "").toLowerCase().includes(qq);

    const okZ = !zz || String(w.zone || "").toLowerCase().includes(zz);

    return okQ && okZ;
  });

  const myJobs = (jobs || [])
    .filter((j) => j.clientId === session?.id)
    .slice()
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  function openCreateFor(worker) {
    setErr("");
    setSelectedWorker(worker);
    setTitle(`Necesito ${worker?.service || "un servicio"}`);
    setDesc("");
    setJobPhotos([]);
    setCreateOpen(true);
  }

  function closeCreate() {
    setCreateOpen(false);
    setSelectedWorker(null);
    setTitle("");
    setDesc("");
    setErr("");
    setJobPhotos([]);
  }

  async function addPhoto() {
    setErr("");
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return setErr("Necesito permiso para acceder a tu galería.");

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.88,
      allowsMultipleSelection: true,
      selectionLimit: 6,
    });

    if (res.canceled) return;

    const uris = (res.assets || []).map((a) => a.uri).filter(Boolean);
    if (!uris.length) return;

    setJobPhotos((prev) => Array.from(new Set([...prev, ...uris])).slice(0, 6));
  }

  function removePhoto(uri) {
    setJobPhotos((prev) => prev.filter((x) => x !== uri));
  }

  function submitCreate() {
    setErr("");
    const t = (title || "").trim();
    const d = (desc || "").trim();

    if (!selectedWorker?.id) return setErr("Elegí un trabajador.");
    if (!t || !d) return setErr("Completá título y descripción.");

    const job = onCreateJob({
      proId: selectedWorker.id,
      title: t,
      desc: d,
      service: selectedWorker.service || "",
      zone: selectedWorker.zone || "",
      photos: jobPhotos,
    });

    closeCreate();
    if (job?.id) onOpenJob(job.id);
  }

  // modal max height responsive
  const modalMaxH = Math.max(420, Math.round(height * 0.80));

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.page, { paddingHorizontal: pad, paddingTop: TOP + 8 }]}>
        <View style={[styles.wrap, { maxWidth: maxW, alignSelf: "center" }]}>
          <TopBar
            title="Prestify"
            subtitle={`Hola, ${session?.name || "—"}`}
            rightHint="Usuario"
            onLogout={onLogout}
            compact={isXS}
          />

          <View style={[styles.heroCard, { padding: HERO_PAD }]}>
            <View style={styles.heroGlow} />
            <Text style={[styles.heroTitle, { fontSize: H1 }]}>Encontrá profesionales</Text>
            <Text style={styles.heroSub}>Buscá por servicio y filtrá por zona. Pedí un presupuesto en segundos.</Text>

            <View style={{ marginTop: 12, gap: 10 }}>
              <InputPill value={q} onChangeText={setQ} placeholder="Servicio o nombre… (ej: plomería)" />
              <InputPill value={zone} onChangeText={setZone} placeholder="Zona… (ej: centro)" />
            </View>
          </View>

          <SectionHeader title="Profesionales" right={`${filtered.length}`} />

          <ScrollView
            contentContainerStyle={{ paddingBottom: LIST_BOTTOM }} // ✅ clave
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {filtered.length === 0 ? (
              <EmptyState title="Sin resultados" desc="Probá cambiando el servicio o la zona." />
            ) : (
              filtered.map((w, idx) => (
                <WorkerCard
                  key={w.id}
                  worker={w}
                  idx={idx}
                  ratingText={ratingLabel ? `⭐ ${ratingLabel(w)}` : "⭐ —"}
                  onPress={() => openCreateFor(w)}
                  compact={isXS}
                />
              ))
            )}

            <SectionHeader title="Mis trabajos" right={`${myJobs.length}`} />

            {myJobs.length === 0 ? (
              <EmptyState title="Todavía no creaste trabajos" desc="Cuando solicites uno, te va a aparecer acá." />
            ) : (
              myJobs.map((j, idx) => (
                <TouchableOpacity
                  key={j.id}
                  style={[styles.jobRow, isXS && styles.jobRowCompact]}
                  activeOpacity={0.9}
                  onPress={() => onOpenJob(j.id)}
                >
                  <View style={[styles.jobStripe, { backgroundColor: stripeColor(idx) }]} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <Text style={styles.jobTitle} numberOfLines={1}>
                        {j.title}
                      </Text>
                      <StatusPill status={j.status} />
                    </View>

                    <Text style={styles.jobMeta} numberOfLines={1}>
                      {j.service} · {j.zone}
                    </Text>

                    <Text style={styles.jobHint} numberOfLines={1}>
                      Abrí para ver detalle, chat y calificación.
                    </Text>
                  </View>

                  {!isXS && (
                    <View style={styles.arrowCircle}>
                      <Text style={styles.arrowText}>↗</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>

        {/* MODAL */}
        <Modal visible={createOpen} transparent animationType="fade" onRequestClose={closeCreate}>
          <View style={styles.modalOverlay}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.modalKav}>
              <View style={styles.modalCard}>
                <View style={styles.modalGlow} />

                <View style={styles.modalTop}>
                  <Text style={styles.modalTitle}>Solicitar trabajo</Text>
                  <TouchableOpacity onPress={closeCreate} activeOpacity={0.85} style={styles.xBtn}>
                    <Text style={styles.xText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={[styles.modalScroll, { maxHeight: modalMaxH }]}
                  contentContainerStyle={styles.modalContent}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.miniInfo}>
                    <View style={styles.miniAvatar}>
                      <Text style={styles.miniAvatarText}>
                        {(selectedWorker?.name || "P").slice(0, 1).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={styles.miniInfoTitle} numberOfLines={1}>
                        {selectedWorker?.name || "—"}
                      </Text>
                      <Text style={styles.miniInfoSub} numberOfLines={1}>
                        {selectedWorker?.service || "—"} · {selectedWorker?.zone || "—"}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.label}>Título</Text>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Ej: Arreglar pérdida"
                    placeholderTextColor="rgba(234,240,255,0.45)"
                    style={styles.input}
                  />

                  <Text style={styles.label}>Descripción</Text>
                  <TextInput
                    value={desc}
                    onChangeText={setDesc}
                    placeholder="Contá el problema, horarios, referencias…"
                    placeholderTextColor="rgba(234,240,255,0.45)"
                    style={[styles.input, { minHeight: isXS ? 86 : 104, textAlignVertical: "top" }]}
                    multiline
                  />

                  <View style={{ marginTop: 12 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                      <Text style={styles.labelInline}>Fotos (opcional)</Text>
                      <Text style={styles.count}>{jobPhotos.length}/6</Text>
                    </View>

                    <View style={styles.photoRow}>
                      <TouchableOpacity style={[styles.ghostBtn, isXS && styles.btnFull]} onPress={addPhoto} activeOpacity={0.9}>
                        <Text style={styles.ghostText}>Agregar</Text>
                      </TouchableOpacity>
                      <Text style={[styles.tinyHint, isXS && { marginTop: 8 }]}>Tocá una para quitarla</Text>
                    </View>

                    {jobPhotos.length > 0 && (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
                        {jobPhotos.map((uri) => (
                          <TouchableOpacity key={uri} activeOpacity={0.9} onPress={() => removePhoto(uri)}>
                            <Image source={{ uri }} style={[styles.thumb, isXS && styles.thumbXS]} />
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    )}
                  </View>

                  {!!err && <Text style={styles.error}>{err}</Text>}

                  <View style={[styles.modalActions, isXS && styles.modalActionsStack]}>
                    <TouchableOpacity style={[styles.ghostBtn, styles.btnFlex, isXS && styles.btnFull]} onPress={closeCreate} activeOpacity={0.9}>
                      <Text style={styles.ghostText}>Cancelar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.primaryBtn, styles.btnFlex, isXS && styles.btnFull, { marginTop: 0 }]}
                      onPress={submitCreate}
                      activeOpacity={0.92}
                    >
                      <Text style={styles.primaryText}>Crear</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>

        <ExpoStatusBar style="light" />
      </View>
    </SafeAreaView>
  );
}

/* =========================
   HOME TRABAJADOR
========================= */
function HomeWorker({ session, jobs, getUserById, onLogout, onOpenJob, onAcceptJob, onDoneJob }) {
  const { width, height } = useWindowDimensions();
  const isXS = width < 360;
  const isSM = width >= 360 && width < 420;

  const TOP = Platform.OS === "android" ? (RNStatusBar.currentHeight || 0) : 0;

  const pad = isXS ? 12 : isSM ? 16 : 22;
  const maxW = 920;

  const LIST_BOTTOM = Math.max(120, Math.round(height * 0.14));

  const H1 = isXS ? 22 : isSM ? 26 : 28;
  const HERO_PAD = isXS ? 14 : 18;

  const myJobs = (jobs || [])
    .filter((j) => j.proId === session?.id)
    .slice()
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.page, { paddingHorizontal: pad, paddingTop: TOP + 8 }]}>
        <View style={[styles.wrap, { maxWidth: maxW, alignSelf: "center" }]}>
          <TopBar
            title="Prestify"
            subtitle={`Panel trabajador · ${session?.name || "—"}`}
            rightHint="Trabajador"
            onLogout={onLogout}
            compact={isXS}
          />

          <View style={[styles.heroCardWorker, { padding: HERO_PAD }]}>
            <View style={styles.heroGlowWorker} />
            <Text style={[styles.heroTitle, { fontSize: H1 }]}>Solicitudes</Text>
            <Text style={styles.heroSub}>Aceptá pedidos y marcá como terminado cuando finalices.</Text>
          </View>

          <SectionHeader title="Tus trabajos" right={`${myJobs.length}`} />

          <ScrollView
            contentContainerStyle={{ paddingBottom: LIST_BOTTOM }} // ✅ clave
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {myJobs.length === 0 ? (
              <EmptyState title="Sin solicitudes por ahora" desc="Cuando un cliente te elija, te aparece acá." />
            ) : (
              myJobs.map((j) => {
                const client = getUserById ? getUserById(j.clientId) : null;
                const canAccept = j.status === "open";
                const canDone = j.status === "accepted";

                return (
                  <View key={j.id} style={[styles.stageCard, { borderColor: stageBorder(j.status) }]}>
                    <View style={styles.stageTop}>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={styles.stageTitle} numberOfLines={1}>
                          {j.title}
                        </Text>
                        <Text style={styles.stageSub} numberOfLines={1}>
                          {client?.name || "Cliente"} · {j.service} · {j.zone}
                        </Text>
                      </View>
                      <StatusPill status={j.status} dark />
                    </View>

                    <View style={[styles.stageActions, isXS && styles.stageActionsStack]}>
                      <TouchableOpacity
                        style={[styles.ghostBtn, styles.btnFlex, isXS && styles.btnFull]}
                        onPress={() => onOpenJob(j.id)}
                        activeOpacity={0.9}
                      >
                        <Text style={styles.ghostText}>Ver</Text>
                      </TouchableOpacity>

                      {canAccept && (
                        <TouchableOpacity
                          style={[styles.primaryBtn, styles.btnFlex, isXS && styles.btnFull, { marginTop: 0 }]}
                          onPress={() => onAcceptJob?.(j.id)}
                          activeOpacity={0.92}
                        >
                          <Text style={styles.primaryText}>Aceptar</Text>
                        </TouchableOpacity>
                      )}

                      {canDone && (
                        <TouchableOpacity
                          style={[styles.primaryBtn, styles.btnFlex, isXS && styles.btnFull, { marginTop: 0 }]}
                          onPress={() => onDoneJob?.(j.id)}
                          activeOpacity={0.92}
                        >
                          <Text style={styles.primaryText}>Terminar</Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    <View style={styles.stageLine} />
                    <Text style={styles.stageHint}>Tip: respondé rápido para mejorar tu ranking y reseñas.</Text>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>

        <ExpoStatusBar style="light" />
      </View>
    </SafeAreaView>
  );
}

/* =========================
   SMALL COMPONENTS
========================= */
function SectionHeader({ title, right }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {!!right && <Text style={styles.sectionRight}>{right}</Text>}
    </View>
  );
}

function EmptyState({ title, desc }) {
  return (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDesc}>{desc}</Text>
    </View>
  );
}

function InputPill({ value, onChangeText, placeholder }) {
  return (
    <View style={styles.inputWrap}>
      <Text style={styles.inputIcon}>⌕</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(234,240,255,0.55)"
        style={styles.inputHero}
      />
    </View>
  );
}

function WorkerCard({ worker, idx, ratingText, onPress, compact }) {
  const accent = workerAccent(idx);
  const hasPhoto = worker?.photos?.[0];

  return (
    <View style={[styles.workerCard, compact && styles.workerCardCompact]}>
      <View style={[styles.workerAccent, { backgroundColor: accent }]} />

      <View style={[styles.workerTop, compact && styles.workerTopCompact]}>
        {hasPhoto ? (
          <Image source={{ uri: worker.photos[0] }} style={[styles.workerPhoto, compact && styles.workerPhotoCompact]} />
        ) : (
          <View style={[styles.iconCircle, compact && styles.iconCircleCompact]}>
            <Text style={styles.iconText}>{(worker?.service || "S").slice(0, 1).toUpperCase()}</Text>
          </View>
        )}

        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.workerName, compact && styles.workerNameCompact]} numberOfLines={1}>
            {worker?.name || "Profesional"}
          </Text>
          <Text style={styles.workerMeta} numberOfLines={1}>
            {worker?.service || "Servicio"} · {worker?.zone || "Zona"}
          </Text>

          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", marginTop: compact ? 8 : 10 }}>
            <Tag text={worker?.service || "Servicio"} />
            <Tag text={worker?.zone || "Zona"} />
            <Tag text={ratingText} invert />
          </View>
        </View>

        {!compact && (
          <View style={styles.arrowCircle}>
            <Text style={styles.arrowText}>↗</Text>
          </View>
        )}
      </View>

      <TouchableOpacity style={[styles.primaryBtn, compact && styles.btnFull]} onPress={onPress} activeOpacity={0.92}>
        <Text style={styles.primaryText}>Solicitar</Text>
      </TouchableOpacity>
    </View>
  );
}

function Tag({ text, invert = false }) {
  return (
    <View style={[styles.tag, invert && styles.tagInvert]}>
      <Text style={[styles.tagText, invert && styles.tagTextInvert]} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

function StatusPill({ status, dark = false }) {
  const s = status || "open";
  const label = s === "open" ? "Pendiente" : s === "accepted" ? "Aceptado" : s === "done" ? "Terminado" : s;

  const tint = s === "open" ? C.PURPLE : s === "accepted" ? C.YELLOW : s === "done" ? C.GREEN : C.BLUE_D;

  return (
    <View
      style={[
        styles.statusPill,
        {
          backgroundColor: dark ? "rgba(255,255,255,0.12)" : "rgba(127,179,255,0.10)",
          borderColor: dark ? "rgba(255,255,255,0.18)" : "rgba(234,240,255,0.12)",
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: tint }]} />
      <Text style={[styles.statusText, { color: dark ? "#fff" : C.INK }]}>{label}</Text>
    </View>
  );
}

function stripeColor(i) {
  const arr = [C.PURPLE, C.BLUE_D, C.GREEN, C.YELLOW, C.RED];
  return arr[i % arr.length];
}

function workerAccent(i) {
  const arr = [
    "rgba(124,92,255,0.40)",
    "rgba(59,130,246,0.40)",
    "rgba(191,234,106,0.35)",
    "rgba(255,200,87,0.35)",
    "rgba(255,107,107,0.35)",
  ];
  return arr[i % arr.length];
}

function stageBorder(status) {
  if (status === "open") return "rgba(124,92,255,0.38)";
  if (status === "accepted") return "rgba(255,200,87,0.38)";
  if (status === "done") return "rgba(191,234,106,0.35)";
  return "rgba(127,179,255,0.25)";
}

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.BG },
  page: { flex: 1, backgroundColor: C.BG },
  wrap: { width: "100%" },

  /* topbar */
  top: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  topCompact: { marginBottom: 10 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "rgba(127,179,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(127,179,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarCompact: { width: 40, height: 40, borderRadius: 14 },
  avatarText: { fontWeight: "900", color: C.INK, fontSize: 16 },
  avatarTextCompact: { fontSize: 15 },
  topTitle: { fontSize: 28, fontWeight: "900", color: C.INK, letterSpacing: 0.2 },
  topTitleCompact: { fontSize: 24 },
  topSub: { marginTop: 2, color: C.MUTED, fontWeight: "800" },
  topSubCompact: { fontSize: 12 },

  hintPill: {
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: "rgba(234,240,255,0.06)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  hintPillText: { color: C.INK, fontWeight: "900", fontSize: 12, opacity: 0.9 },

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

  /* hero */
  heroCard: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: C.SURFACE,
    overflow: "hidden",
  },
  heroGlow: {
    position: "absolute",
    top: -120,
    right: -120,
    width: 240,
    height: 240,
    borderRadius: 240,
    backgroundColor: "rgba(124,92,255,0.40)",
  },
  heroTitle: { fontWeight: "900", color: C.INK },
  heroSub: { marginTop: 6, color: C.MUTED, fontWeight: "800", lineHeight: 18 },

  heroCardWorker: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: C.SURFACE,
    overflow: "hidden",
  },
  heroGlowWorker: {
    position: "absolute",
    top: -120,
    left: -120,
    width: 240,
    height: 240,
    borderRadius: 240,
    backgroundColor: "rgba(59,130,246,0.35)",
  },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(127,179,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inputIcon: { color: C.INK, fontWeight: "900", opacity: 0.9 },
  inputHero: { flex: 1, color: C.INK, fontWeight: "800", fontSize: 15 },

  /* sections */
  sectionRow: { marginTop: 16, marginBottom: 8, flexDirection: "row", alignItems: "center" },
  sectionTitle: { fontSize: 16, fontWeight: "900", color: C.INK },
  sectionRight: { marginLeft: "auto", color: C.MUTED_2, fontWeight: "900" },

  emptyCard: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: C.SURFACE,
    borderRadius: 22,
    padding: 14,
  },
  emptyTitle: { color: C.INK, fontWeight: "900", fontSize: 14 },
  emptyDesc: { marginTop: 6, color: C.MUTED, fontWeight: "800", lineHeight: 18 },

  /* worker card */
  workerCard: {
    borderRadius: 24,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    marginTop: 10,
    backgroundColor: C.SURFACE,
    overflow: "hidden",
  },
  workerCardCompact: { padding: 12 },
  workerAccent: {
    position: "absolute",
    left: -40,
    top: -40,
    width: 120,
    height: 120,
    borderRadius: 999,
  },
  workerTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  workerTopCompact: { gap: 10 },
  workerPhoto: {
    width: 48,
    height: 48,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.14)",
  },
  workerPhotoCompact: { width: 44, height: 44, borderRadius: 16 },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 18,
    backgroundColor: "rgba(127,179,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(127,179,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleCompact: { width: 44, height: 44, borderRadius: 16 },
  iconText: { fontWeight: "900", color: C.INK, fontSize: 16 },
  workerName: { fontSize: 18, fontWeight: "900", color: C.INK },
  workerNameCompact: { fontSize: 16 },
  workerMeta: { marginTop: 2, color: C.MUTED, fontWeight: "800" },

  arrowCircle: {
    width: 38,
    height: 38,
    borderRadius: 16,
    backgroundColor: "rgba(234,240,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: { fontWeight: "900", color: C.INK, fontSize: 16 },

  tag: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "rgba(234,240,255,0.06)",
    maxWidth: "100%",
  },
  tagInvert: {
    backgroundColor: "rgba(127,179,255,0.12)",
    borderColor: "rgba(127,179,255,0.18)",
  },
  tagText: { fontWeight: "900", color: C.INK, fontSize: 12, opacity: 0.9 },
  tagTextInvert: { color: C.INK, opacity: 0.95 },

  /* buttons */
  primaryBtn: {
    marginTop: 14,
    backgroundColor: C.BLUE_D,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontWeight: "900", fontSize: 15 },

  ghostBtn: {
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: "rgba(234,240,255,0.06)",
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
    paddingHorizontal: 12,
    minWidth: 120,
  },
  ghostText: { fontWeight: "900", color: C.INK },
  btnFull: { width: "100%" },
  btnFlex: { flex: 1 },

  /* my jobs rows */
  jobRow: {
    marginTop: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: C.SURFACE,
    padding: 14,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  jobRowCompact: { padding: 12 },
  jobStripe: { width: 10, alignSelf: "stretch", borderRadius: 999 },
  jobTitle: { fontWeight: "900", color: C.INK, fontSize: 16, flex: 1, minWidth: 140 },
  jobMeta: { marginTop: 6, color: C.MUTED, fontWeight: "800" },
  jobHint: { marginTop: 4, color: C.MUTED_2, fontWeight: "800" },

  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 99 },
  statusText: { fontWeight: "900", fontSize: 12 },

  /* modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.62)",
    justifyContent: "center",
    alignItems: "center",
    padding: 14,
  },
  modalKav: { width: "100%", alignItems: "center" },
  modalCard: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: C.SURFACE,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    overflow: "hidden",
  },
  modalGlow: {
    position: "absolute",
    top: -140,
    right: -140,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: "rgba(59,130,246,0.22)",
  },
  modalTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 6,
  },
  modalTitle: { fontSize: 16, fontWeight: "900", color: C.INK },
  xBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: "rgba(234,240,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  xText: { fontSize: 14, fontWeight: "900", color: C.INK, opacity: 0.9 },
  modalScroll: { width: "100%", flexGrow: 0 },
  modalContent: { padding: 12, paddingBottom: 14 },

  miniInfo: {
    marginTop: 8,
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    backgroundColor: C.SURFACE_2,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  miniAvatar: {
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: "rgba(127,179,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(127,179,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  miniAvatarText: { color: C.INK, fontWeight: "900" },
  miniInfoTitle: { fontWeight: "900", color: C.INK, fontSize: 14 },
  miniInfoSub: { marginTop: 4, color: C.MUTED, fontWeight: "800", fontSize: 12 },

  label: { marginTop: 10, marginBottom: 6, fontWeight: "900", color: C.INK, opacity: 0.9, fontSize: 13 },
  labelInline: { fontWeight: "900", color: C.INK, opacity: 0.9, fontSize: 13 },
  count: { fontWeight: "900", color: C.MUTED, fontSize: 12 },

  input: {
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.12)",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: C.INK,
    backgroundColor: "rgba(234,240,255,0.06)",
  },

  photoRow: { marginTop: 10, flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" },

  thumb: {
    width: 72,
    height: 72,
    borderRadius: 18,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "rgba(234,240,255,0.14)",
    backgroundColor: "rgba(234,240,255,0.06)",
  },
  thumbXS: { width: 64, height: 64, borderRadius: 16 },
  tinyHint: { color: C.MUTED_2, fontWeight: "800", fontSize: 12 },

  modalActions: { flexDirection: "row", gap: 10, marginTop: 14 },
  modalActionsStack: { flexDirection: "column" },

  error: { marginTop: 10, fontWeight: "900", color: C.ERROR },

  /* worker stage cards */
  stageCard: {
    borderRadius: 26,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    backgroundColor: C.SURFACE,
  },
  stageTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  stageTitle: { fontSize: 18, fontWeight: "900", color: C.INK },
  stageSub: { marginTop: 6, fontWeight: "800", color: C.MUTED },
  stageLine: { marginTop: 12, height: 1, backgroundColor: "rgba(234,240,255,0.08)" },
  stageHint: { marginTop: 10, color: C.MUTED_2, fontWeight: "800" },
  stageActions: { flexDirection: "row", gap: 10, marginTop: 12 },
  stageActionsStack: { flexDirection: "column" },
});
