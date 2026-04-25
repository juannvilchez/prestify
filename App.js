// App.js
import React from "react";
import { View } from "react-native";

import Login from "./screens/Login";
import Register from "./screens/Register";
import Home from "./screens/Home";
import JobDetail from "./screens/JobDetail";
import Chat from "./screens/Chat";
import Rate from "./screens/Rate";

function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(16).slice(2)}-${Date.now()}`;
}

function avgRatingFromStars(sumStars, count) {
  if (!count) return 0;
  return Math.round((sumStars / count) * 10) / 10;
}

export default function App() {
  // ====== DATA LOCAL (MVP) ======
  const [users, setUsers] = React.useState([
    {
      id: "u1",
      role: "usuario",
      name: "Usuario Demo",
      email: "usuario@demo.com",
      password: "1234",
      ratingSum: 0,
      ratingCount: 0,
    },
    {
      id: "t1",
      role: "trabajador",
      name: "Trabajador Demo",
      email: "trabajador@demo.com",
      password: "1234",
      service: "Plomería",
      zone: "Centro",
      photos: [],
      ratingSum: 23,
      ratingCount: 6,
    },
    {
      id: "t2",
      role: "trabajador",
      name: "María Electricista",
      email: "maria@demo.com",
      password: "1234",
      service: "Electricidad",
      zone: "Barrio Norte",
      photos: [],
      ratingSum: 19,
      ratingCount: 5,
    },
  ]);

  // jobs: trabajo publicado por usuario, asignado a un trabajador
  const [jobs, setJobs] = React.useState([
    // { id, clientId, proId, title, desc, service, zone, photos:[], status, createdAt }
  ]);

  // messages por job
  const [messages, setMessages] = React.useState([
    // { id, jobId, fromId, text, at }
  ]);

  // ratings: guardamos para no calificar 2 veces el mismo trabajo
  const [ratings, setRatings] = React.useState([
    // { id, jobId, fromId, toId, stars, comment, at }
  ]);

  // session + navegación simple
  const [session, setSession] = React.useState(null);
  const [screen, setScreen] = React.useState("login"); // login | register | home | job | chat | rate
  const [params, setParams] = React.useState({});

  function navigate(nextScreen, nextParams = {}) {
    setScreen(nextScreen);
    setParams(nextParams);
  }

  function onLogout() {
    setSession(null);
    navigate("login");
  }

  function registerUser(payload) {
    const email = String(payload.email || "").trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, error: "Ese email ya está registrado." };
    }

    const newUser = {
      id: uid("u"),
      role: payload.role,
      name: payload.name,
      email,
      password: payload.password,
      ratingSum: 0,
      ratingCount: 0,
      ...(payload.role === "trabajador"
        ? { service: payload.service, zone: payload.zone, photos: payload.photos || [] }
        : {}),
    };

    setUsers((prev) => [newUser, ...prev]);
    return { ok: true, user: newUser };
  }

  function createJob({ proId, title, desc, service, zone, photos }) {
    const job = {
      id: uid("job"),
      clientId: session.id,
      proId,
      title: String(title || "").trim(),
      desc: String(desc || "").trim(),
      service: String(service || "").trim(),
      zone: String(zone || "").trim(),
      photos: Array.isArray(photos) ? photos.filter(Boolean) : [], // ✅ NUEVO
      status: "open", // open | accepted | done
      createdAt: Date.now(),
    };

    setJobs((prev) => [job, ...prev]);

    // mensaje inicial
    setMessages((prev) => [
      {
        id: uid("msg"),
        jobId: job.id,
        fromId: session.id,
        text: `Hola! Te envío este trabajo: ${job.title}`,
        at: Date.now(),
      },
      ...prev,
    ]);

    return job;
  }

  function acceptJob(jobId) {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: "accepted", acceptedAt: Date.now() } : j))
    );
  }

  function markJobDone(jobId) {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: "done", doneAt: Date.now() } : j))
    );
  }

  function sendMessage(jobId, text) {
    const t = String(text || "").trim();
    if (!t) return;
    const msg = { id: uid("msg"), jobId, fromId: session.id, text: t, at: Date.now() };
    setMessages((prev) => [msg, ...prev]);
  }

  function hasRated(jobId, fromId) {
    return ratings.some((r) => r.jobId === jobId && r.fromId === fromId);
  }

  function rateUser({ jobId, toId, stars, comment }) {
    if (hasRated(jobId, session.id)) return { ok: false, error: "Ya calificaste este trabajo." };

    const s = Math.max(1, Math.min(5, Number(stars || 0)));
    const r = {
      id: uid("rate"),
      jobId,
      fromId: session.id,
      toId,
      stars: s,
      comment: String(comment || "").trim(),
      at: Date.now(),
    };

    setRatings((prev) => [r, ...prev]);

    // actualizar reputación del usuario calificado
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== toId) return u;
        const nextSum = (u.ratingSum || 0) + s;
        const nextCount = (u.ratingCount || 0) + 1;
        return { ...u, ratingSum: nextSum, ratingCount: nextCount };
      })
    );

    return { ok: true };
  }

  function getUserById(id) {
    return users.find((u) => u.id === id) || null;
  }

  function ratingLabel(u) {
    const avg = avgRatingFromStars(u?.ratingSum || 0, u?.ratingCount || 0);
    const count = u?.ratingCount || 0;
    return count ? `${avg}★ (${count})` : "Sin calificaciones";
  }

  return (
    <View style={{ flex: 1 }}>
      {screen === "login" && (
        <Login
          users={users}
          onLoginSuccess={(user) => {
            setSession(user);
            navigate("home");
          }}
          goRegister={() => navigate("register")}
        />
      )}

      {screen === "register" && (
        <Register
          registerUser={registerUser}
          goLogin={() => navigate("login")}
          onRegistered={(user) => {
            setSession(user);
            navigate("home");
          }}
        />
      )}

      {screen === "home" && (
        <Home
          session={session}
          users={users}
          jobs={jobs}
          ratingLabel={ratingLabel}
          getUserById={getUserById}
          onLogout={onLogout}
          onCreateJob={({ proId, title, desc, service, zone, photos }) => {
            const job = createJob({ proId, title, desc, service, zone, photos });
            return job;
          }}
          onOpenJob={(jobId) => navigate("job", { mode: "job_detail", jobId })}
          onAcceptJob={(jobId) => acceptJob(jobId)}
          onDoneJob={(jobId) => markJobDone(jobId)}
        />
      )}

      {screen === "job" && (
        <JobDetail
          session={session}
          users={users}
          jobs={jobs}
          ratingLabel={ratingLabel}
          getUserById={getUserById}
          jobId={params.jobId}
          mode={params.mode}
          onBack={() => navigate("home")}
          onAcceptJob={(jobId) => acceptJob(jobId)}
          onDoneJob={(jobId) => markJobDone(jobId)}
          onOpenChat={(jobId) => navigate("chat", { jobId })}
          onOpenRate={(jobId, toId) => navigate("rate", { jobId, toId })}
          hasRated={(jobId, fromId) => hasRated(jobId, fromId)}
          onLogout={onLogout}
        />
      )}

      {screen === "chat" && (
        <Chat
          session={session}
          users={users}
          jobs={jobs}
          messages={messages}
          jobId={params.jobId}
          getUserById={getUserById}
          onBack={() => navigate("job", { mode: "job_detail", jobId: params.jobId })}
          onSend={(text) => sendMessage(params.jobId, text)}
          onLogout={onLogout}
        />
      )}

      {screen === "rate" && (
        <Rate
          session={session}
          users={users}
          jobs={jobs}
          jobId={params.jobId}
          toId={params.toId}
          getUserById={getUserById}
          onBack={() => navigate("job", { mode: "job_detail", jobId: params.jobId })}
          onSubmit={(stars, comment) => rateUser({ jobId: params.jobId, toId: params.toId, stars, comment })}
          onLogout={onLogout}
        />
      )}
    </View>
  );
}
