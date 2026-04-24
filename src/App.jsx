import React, { useState, useEffect, useRef } from "react";
import { Book, Play, Pause, Plus, Clock, FileText, Calendar, ChevronLeft, Library, BarChart3, PenLine, Trash2 } from "lucide-react";

const STORAGE_KEY = "reading_tracker_data_v1";

const pad = (n) => String(n).padStart(2, "0");
const fmtTime = (sec) => `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`;
const fmtHours = (sec) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h === 0) return `${m}분`;
  return `${h}시간 ${m}분`;
};
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const fmtDateKorean = (d) =>
  `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${["일", "월", "화", "수", "목", "금", "토"][d.getDay()]}요일`;

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { sessions: [], notes: {} };
  } catch {
    return { sessions: [], notes: {} };
  }
}
function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("save failed", e);
  }
}

export default function App() {
  const [tab, setTab] = useState("record");
  const [data, setData] = useState({ sessions: [], notes: {} });
  const [selectedBook, setSelectedBook] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setData(loadData());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveData(data);
  }, [data, loaded]);

  const addSession = (s) => setData((p) => ({ ...p, sessions: [s, ...p.sessions] }));
  const deleteSession = (id) =>
    setData((p) => ({ ...p, sessions: p.sessions.filter((s) => s.id !== id) }));
  const updateNote = (book, text) =>
    setData((p) => ({ ...p, notes: { ...p.notes, [book]: text } }));

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Geist:wght@300;400;500;600&display=swap');
        :root {
          --bg: #f5f1e8;
          --bg-2: #ebe4d3;
          --card: #faf7ef;
          --ink: #2d3a2e;
          --ink-soft: #5a6b5c;
          --ink-mute: #8a9689;
          --accent: #4a6b4d;
          --accent-deep: #2f4a32;
          --accent-soft: #c8d4bf;
          --line: #d9cfba;
          --danger: #a85a4a;
        }
        * { box-sizing: border-box; }
        body { font-family: 'Geist', sans-serif; margin: 0; }
        .serif { font-family: 'Fraunces', serif; font-optical-sizing: auto; }
        .sans { font-family: 'Geist', sans-serif; }
        input, textarea, button { font-family: inherit; }
        input:focus, textarea:focus { outline: none; border-color: var(--accent) !important; }
        .noise {
          background-image: radial-gradient(rgba(74,107,77,0.04) 1px, transparent 1px);
          background-size: 18px 18px;
        }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px);} to { opacity: 1; transform: none; } }
        .fadeup { animation: fadeUp 0.4s ease both; }
      `}</style>

      <header className="border-b noise" style={{ borderColor: "var(--line)" }}>
        <div className="max-w-3xl mx-auto px-6 pt-10 pb-6">
          <div className="flex items-baseline gap-3">
            <div className="serif text-4xl" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>
              읽는 시간
            </div>
            <div className="serif italic text-lg" style={{ color: "var(--ink-mute)" }}>
              reading journal
            </div>
          </div>
          <div className="mt-1 text-sm" style={{ color: "var(--ink-soft)" }}>
            한 권, 한 장, 한 줄씩 쌓아가는 독서의 기록
          </div>
        </div>
        <div className="max-w-3xl mx-auto px-6">
          <nav className="flex gap-1">
            {[
              { id: "record", label: "기록하기", icon: PenLine },
              { id: "library", label: "내 서재", icon: Library },
              { id: "stats", label: "월간 통계", icon: BarChart3 },
            ].map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => { setTab(id); setSelectedBook(null); }}
                  className="relative px-4 py-3 text-sm flex items-center gap-2 transition-colors"
                  style={{
                    color: active ? "var(--accent-deep)" : "var(--ink-mute)",
                    fontWeight: active ? 500 : 400,
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  <Icon size={15} strokeWidth={active ? 2 : 1.5} />
                  {label}
                  {active && (
                    <div
                      className="absolute left-3 right-3 bottom-0 h-px"
                      style={{ background: "var(--accent-deep)" }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 pb-24">
        {tab === "record" && <RecordTab sessions={data.sessions} onAdd={addSession} onDelete={deleteSession} />}
        {tab === "library" && !selectedBook && (
          <LibraryTab sessions={data.sessions} onSelect={setSelectedBook} />
        )}
        {tab === "library" && selectedBook && (
          <BookNoteView
            book={selectedBook}
            sessions={data.sessions.filter((s) => s.book === selectedBook)}
            note={data.notes[selectedBook] || ""}
            onNoteChange={(t) => updateNote(selectedBook, t)}
            onBack={() => setSelectedBook(null)}
          />
        )}
        {tab === "stats" && <StatsTab sessions={data.sessions} />}
      </main>
    </div>
  );
}

function RecordTab({ sessions, onAdd, onDelete }) {
  const [book, setBook] = useState("");
  const [pages, setPages] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const today = new Date();
  const canSave = book.trim() && pages && seconds > 0;

  const save = () => {
    if (!canSave) return;
    const pageNum = parseInt(pages, 10);
    const pace = seconds > 0 ? (pageNum / (seconds / 60)).toFixed(2) : "0";
    onAdd({
      id: Date.now(),
      book: book.trim(),
      pages: pageNum,
      seconds,
      date: todayKey(),
      pace: parseFloat(pace),
    });
    setBook("");
    setPages("");
    setSeconds(0);
    setRunning(false);
  };

  return (
    <div className="fadeup">
      <div className="mb-8">
        <div className="serif italic text-sm" style={{ color: "var(--ink-mute)" }}>today</div>
        <div className="serif text-2xl mt-1" style={{ fontWeight: 400 }}>
          {fmtDateKorean(today)}
        </div>
      </div>

      <div
        className="rounded-sm p-8 mb-8"
        style={{ background: "var(--card)", border: "1px solid var(--line)" }}
      >
        <label className="block mb-6">
          <div className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--ink-mute)" }}>
            Book Title
          </div>
          <input
            type="text"
            value={book}
            onChange={(e) => setBook(e.target.value)}
            placeholder="어떤 책을 읽고 계신가요?"
            className="w-full serif text-xl pb-2 bg-transparent border-b transition-colors"
            style={{ borderColor: "var(--line)", color: "var(--ink)", fontWeight: 400 }}
          />
        </label>

        <div className="flex items-center justify-between py-6 border-t border-b my-6"
             style={{ borderColor: "var(--line)" }}>
          <div>
            <div className="text-xs uppercase tracking-widest mb-1" style={{ color: "var(--ink-mute)" }}>
              Timer
            </div>
            <div className="serif text-5xl tabular-nums" style={{ fontWeight: 300, letterSpacing: "-0.02em" }}>
              {fmtTime(seconds)}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setRunning((r) => !r)}
              className="w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95"
              style={{
                background: running ? "var(--accent-deep)" : "var(--accent)",
                color: "var(--card)",
                border: "none",
                cursor: "pointer",
              }}
            >
              {running ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
            </button>
            {seconds > 0 && !running && (
              <button
                onClick={() => setSeconds(0)}
                className="px-4 text-xs uppercase tracking-widest transition-opacity hover:opacity-60"
                style={{ color: "var(--ink-mute)", background: "transparent", border: "none", cursor: "pointer" }}
              >
                reset
              </button>
            )}
          </div>
        </div>

        <label className="block mb-8">
          <div className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--ink-mute)" }}>
            Pages Read
          </div>
          <input
            type="number"
            min="0"
            value={pages}
            onChange={(e) => setPages(e.target.value)}
            placeholder="0"
            className="w-full serif text-xl pb-2 bg-transparent border-b transition-colors"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}
          />
        </label>

        <button
          onClick={save}
          disabled={!canSave}
          className="w-full py-3 rounded-sm text-sm tracking-widest uppercase transition-all"
          style={{
            background: canSave ? "var(--accent-deep)" : "var(--bg-2)",
            color: canSave ? "var(--card)" : "var(--ink-mute)",
            cursor: canSave ? "pointer" : "not-allowed",
            fontWeight: 500,
            border: "none",
          }}
        >
          Save Session
        </button>
      </div>

      <div>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="serif text-xl" style={{ fontWeight: 400 }}>
            기록된 세션
          </h2>
          <span className="text-xs" style={{ color: "var(--ink-mute)" }}>
            {sessions.length} sessions
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-16 serif italic" style={{ color: "var(--ink-mute)" }}>
            아직 기록이 없어요.<br />
            첫 독서 세션을 저장해보세요.
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <SessionCard key={s.id} session={s} onDelete={() => onDelete(s.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SessionCard({ session, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div
      className="p-5 rounded-sm flex items-start justify-between group"
      style={{ background: "var(--card)", border: "1px solid var(--line)" }}
    >
      <div className="flex-1 min-w-0">
        <div className="text-xs mb-1" style={{ color: "var(--ink-mute)" }}>
          {session.date}
        </div>
        <div className="serif text-lg truncate" style={{ fontWeight: 500 }}>
          {session.book}
        </div>
        <div className="flex gap-5 mt-2 text-sm" style={{ color: "var(--ink-soft)" }}>
          <span className="flex items-center gap-1.5">
            <Clock size={13} strokeWidth={1.5} /> {fmtTime(session.seconds)}
          </span>
          <span className="flex items-center gap-1.5">
            <FileText size={13} strokeWidth={1.5} /> {session.pages}p
          </span>
          <span className="serif italic" style={{ color: "var(--accent)" }}>
            {session.pace} p/min
          </span>
        </div>
      </div>
      <button
        onClick={() => (confirming ? onDelete() : setConfirming(true))}
        onBlur={() => setConfirming(false)}
        className="p-2 transition-opacity"
        style={{ color: confirming ? "var(--danger)" : "var(--ink-mute)", background: "transparent", border: "none", cursor: "pointer" }}
        title={confirming ? "한 번 더 클릭" : "삭제"}
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

function LibraryTab({ sessions, onSelect }) {
  const books = aggregateBooks(sessions);
  return (
    <div className="fadeup">
      <div className="mb-6">
        <div className="serif italic text-sm" style={{ color: "var(--ink-mute)" }}>my library</div>
        <div className="serif text-3xl mt-1" style={{ fontWeight: 400 }}>
          내 서재
        </div>
        <div className="text-sm mt-1" style={{ color: "var(--ink-soft)" }}>
          {books.length}권의 책이 당신을 기다리고 있어요.
        </div>
      </div>

      {books.length === 0 ? (
        <div className="text-center py-20 serif italic" style={{ color: "var(--ink-mute)" }}>
          아직 읽은 책이 없어요.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {books.map((b, i) => (
            <BookCard key={b.title} book={b} index={i} onClick={() => onSelect(b.title)} />
          ))}
        </div>
      )}
    </div>
  );
}

function BookCard({ book, index, onClick }) {
  const spineColors = ["#4a6b4d", "#7a8a5c", "#a8957a", "#8a6f5c", "#5a7a6b", "#a87a5c"];
  const color = spineColors[index % spineColors.length];
  return (
    <button
      onClick={onClick}
      className="text-left p-5 rounded-sm transition-all hover:shadow-sm group relative overflow-hidden"
      style={{ background: "var(--card)", border: "1px solid var(--line)", cursor: "pointer" }}
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-1.5 transition-all group-hover:w-2"
        style={{ background: color }}
      />
      <div className="pl-3">
        <div className="serif text-lg leading-snug mb-3" style={{ fontWeight: 500 }}>
          {book.title}
        </div>
        <div className="space-y-1.5 text-sm" style={{ color: "var(--ink-soft)" }}>
          <div className="flex justify-between">
            <span style={{ color: "var(--ink-mute)" }}>독서 시간</span>
            <span className="tabular-nums">{fmtHours(book.totalSeconds)}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--ink-mute)" }}>읽은 페이지</span>
            <span className="tabular-nums">{book.totalPages}p</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--ink-mute)" }}>세션</span>
            <span className="tabular-nums">{book.sessionCount}회</span>
          </div>
        </div>
        <div className="mt-4 text-xs flex items-center gap-1 opacity-60 group-hover:opacity-100" style={{ color: "var(--accent-deep)" }}>
          필사 · 메모 보기 →
        </div>
      </div>
    </button>
  );
}

function BookNoteView({ book, sessions, note, onNoteChange, onBack }) {
  const totalSec = sessions.reduce((a, s) => a + s.seconds, 0);
  const totalPages = sessions.reduce((a, s) => a + s.pages, 0);
  return (
    <div className="fadeup">
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm mb-6 transition-opacity hover:opacity-60"
        style={{ color: "var(--ink-soft)", background: "transparent", border: "none", cursor: "pointer" }}
      >
        <ChevronLeft size={16} /> 서재로
      </button>

      <div className="mb-6">
        <div className="serif italic text-sm" style={{ color: "var(--ink-mute)" }}>
          reading notes
        </div>
        <h1 className="serif text-3xl mt-1 leading-tight" style={{ fontWeight: 500 }}>
          {book}
        </h1>
        <div className="flex gap-5 mt-3 text-sm" style={{ color: "var(--ink-soft)" }}>
          <span>{sessions.length} sessions</span>
          <span>{fmtHours(totalSec)}</span>
          <span>{totalPages}p</span>
        </div>
      </div>

      <div
        className="rounded-sm p-6"
        style={{
          background: "var(--card)",
          border: "1px solid var(--line)",
          backgroundImage:
            "repeating-linear-gradient(transparent, transparent 31px, rgba(74,107,77,0.08) 31px, rgba(74,107,77,0.08) 32px)",
        }}
      >
        <div className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--ink-mute)" }}>
          필사 · 메모
        </div>
        <textarea
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="마음에 남은 문장, 떠오른 생각, 옮겨 적고 싶은 구절을 자유롭게 남겨보세요…"
          rows={14}
          className="w-full bg-transparent resize-none serif text-lg leading-8"
          style={{
            color: "var(--ink)",
            lineHeight: "32px",
            fontWeight: 400,
            border: "none",
          }}
        />
        <div className="text-xs mt-2 text-right" style={{ color: "var(--ink-mute)" }}>
          자동 저장됨
        </div>
      </div>
    </div>
  );
}

function StatsTab({ sessions }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthSessions = sessions.filter((s) => {
    const [y, m] = s.date.split("-").map(Number);
    return y === year && m === month + 1;
  });

  const totalSec = monthSessions.reduce((a, s) => a + s.seconds, 0);
  const totalPages = monthSessions.reduce((a, s) => a + s.pages, 0);
  const monthBooks = aggregateBooks(monthSessions);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const readDates = new Set(monthSessions.map((s) => parseInt(s.date.split("-")[2], 10)));
  const dayIntensity = {};
  monthSessions.forEach((s) => {
    const d = parseInt(s.date.split("-")[2], 10);
    dayIntensity[d] = (dayIntensity[d] || 0) + s.seconds;
  });
  const maxIntensity = Math.max(1, ...Object.values(dayIntensity));

  return (
    <div className="fadeup">
      <div className="mb-8">
        <div className="serif italic text-sm" style={{ color: "var(--ink-mute)" }}>
          monthly
        </div>
        <div className="serif text-3xl mt-1" style={{ fontWeight: 400 }}>
          {year}년 {month + 1}월
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-10">
        <StatBox label="독서 시간" value={fmtHours(totalSec)} />
        <StatBox label="총 페이지" value={`${totalPages}p`} />
        <StatBox label="읽은 책" value={`${monthBooks.length}권`} />
      </div>

      <div
        className="rounded-sm p-6 mb-10"
        style={{ background: "var(--card)", border: "1px solid var(--line)" }}
      >
        <div className="text-xs uppercase tracking-widest mb-4" style={{ color: "var(--ink-mute)" }}>
          Reading Days
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2" style={{ color: "var(--ink-mute)" }}>
          {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={"e" + i} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const read = readDates.has(day);
            const intensity = (dayIntensity[day] || 0) / maxIntensity;
            const isToday = day === now.getDate();
            return (
              <div
                key={day}
                className="aspect-square flex items-center justify-center rounded-sm text-sm relative tabular-nums"
                style={{
                  background: read
                    ? `rgba(74,107,77,${0.15 + intensity * 0.55})`
                    : "transparent",
                  color: read ? "var(--accent-deep)" : "var(--ink-mute)",
                  fontWeight: read ? 500 : 400,
                  border: isToday ? "1px solid var(--accent-deep)" : "1px solid transparent",
                }}
              >
                {day}
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-2 mt-4 text-xs" style={{ color: "var(--ink-mute)" }}>
          <span>적게</span>
          {[0.2, 0.4, 0.6, 0.8].map((v) => (
            <div
              key={v}
              className="w-4 h-4 rounded-sm"
              style={{ background: `rgba(74,107,77,${v})` }}
            />
          ))}
          <span>많이</span>
        </div>
      </div>

      <div>
        <div className="text-xs uppercase tracking-widest mb-4" style={{ color: "var(--ink-mute)" }}>
          이번 달 쌓은 책
        </div>
        {monthBooks.length === 0 ? (
          <div className="text-center py-12 serif italic" style={{ color: "var(--ink-mute)" }}>
            이번 달 기록이 없어요.
          </div>
        ) : (
          <BookStack books={monthBooks} />
        )}
      </div>
    </div>
  );
}

function StatBox({ label, value }) {
  return (
    <div
      className="p-4 rounded-sm"
      style={{ background: "var(--card)", border: "1px solid var(--line)" }}
    >
      <div className="text-xs uppercase tracking-widest mb-2" style={{ color: "var(--ink-mute)" }}>
        {label}
      </div>
      <div className="serif text-xl" style={{ fontWeight: 500 }}>{value}</div>
    </div>
  );
}

function BookStack({ books }) {
  const palette = [
    { bg: "#4a6b4d", ink: "#f5f1e8" },
    { bg: "#c8d4bf", ink: "#2f4a32" },
    { bg: "#8a6f5c", ink: "#f5f1e8" },
    { bg: "#e8d9b8", ink: "#5a4a3a" },
    { bg: "#5a7a6b", ink: "#f5f1e8" },
    { bg: "#d4b896", ink: "#4a3a2a" },
    { bg: "#a8957a", ink: "#f5f1e8" },
    { bg: "#7a8a5c", ink: "#f5f1e8" },
  ];

  return (
    <div
      className="rounded-sm p-8 pb-10"
      style={{
        background: "linear-gradient(180deg, var(--card) 0%, var(--bg-2) 100%)",
        border: "1px solid var(--line)",
      }}
    >
      <div className="flex flex-col-reverse items-center gap-0 max-w-sm mx-auto">
        {books.map((b, i) => {
          const c = palette[i % palette.length];
          const maxPages = Math.max(...books.map((x) => x.totalPages));
          const w = 60 + (b.totalPages / Math.max(1, maxPages)) * 35;
          const h = 24 + Math.min(b.sessionCount, 8) * 4;
          return (
            <div
              key={b.title}
              className="flex items-center justify-between px-4 relative transition-transform hover:translate-x-1"
              style={{
                width: `${w}%`,
                height: `${h}px`,
                background: c.bg,
                color: c.ink,
                marginTop: i === 0 ? 0 : "-1px",
                borderRadius: "2px",
                boxShadow: "0 1px 2px rgba(45,58,46,0.12), inset 0 1px 0 rgba(255,255,255,0.08)",
                transform: `translateX(${(i % 2 === 0 ? -1 : 1) * (i * 1.5)}px)`,
              }}
              title={`${b.title} — ${fmtHours(b.totalSeconds)}`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-1 h-3 rounded-full shrink-0"
                  style={{ background: c.ink, opacity: 0.4 }}
                />
                <span className="serif text-sm truncate" style={{ fontWeight: 500 }}>
                  {b.title}
                </span>
              </div>
              <span className="text-xs tabular-nums shrink-0 ml-2 opacity-80">
                {b.totalPages}p
              </span>
            </div>
          );
        })}
        <div
          className="w-full h-2 mt-1"
          style={{
            background: "linear-gradient(180deg, #8a6f5c, #5a4a3a)",
            borderRadius: "1px",
            boxShadow: "0 4px 8px rgba(45,58,46,0.15)",
          }}
        />
      </div>
      <div className="text-center mt-4 serif italic text-sm" style={{ color: "var(--ink-mute)" }}>
        {books.length}권을 쌓았어요
      </div>
    </div>
  );
}

function aggregateBooks(sessions) {
  const map = {};
  for (const s of sessions) {
    if (!map[s.book]) {
      map[s.book] = {
        title: s.book,
        totalSeconds: 0,
        totalPages: 0,
        sessionCount: 0,
        lastDate: s.date,
      };
    }
    map[s.book].totalSeconds += s.seconds;
    map[s.book].totalPages += s.pages;
    map[s.book].sessionCount += 1;
    if (s.date > map[s.book].lastDate) map[s.book].lastDate = s.date;
  }
  return Object.values(map).sort((a, b) => b.totalSeconds - a.totalSeconds);
}