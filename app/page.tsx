"use client";

import { useEffect, useMemo, useState } from "react";

type Task = { id: number; text: string; done: boolean };

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function formatTime(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(WORK_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  useEffect(() => {
    if (secondsLeft !== 0) return;
    const nextIsBreak = !isBreak;
    setIsRunning(false);
    setIsBreak(nextIsBreak);
    setSessionCount((prev) => prev + (isBreak ? 0 : 1));
    setSecondsLeft(nextIsBreak ? BREAK_SECONDS : WORK_SECONDS);
  }, [secondsLeft, isBreak]);

  const progress = useMemo(() => {
    const total = isBreak ? BREAK_SECONDS : WORK_SECONDS;
    return Math.max(0, Math.min(100, (secondsLeft / total) * 100));
  }, [secondsLeft, isBreak]);

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    setTasks((prev) => [{ id: Date.now(), text, done: false }, ...prev]);
    setInput("");
  };

  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    );
  };

  const removeTask = (id: number) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(isBreak ? BREAK_SECONDS : WORK_SECONDS);
  };

  const skipPhase = () => {
    const nextIsBreak = !isBreak;
    setIsRunning(false);
    setIsBreak(nextIsBreak);
    setSecondsLeft(nextIsBreak ? BREAK_SECONDS : WORK_SECONDS);
  };

  const pendingCount = tasks.filter((task) => !task.done).length;

  return (
    <div
      className="relative min-h-screen overflow-hidden text-slate-900"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(255,255,255,0.48), rgba(248,240,250,0.45)), url('/background-rooms.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <main
        className="relative mx-auto flex max-w-5xl flex-col gap-10 px-6 py-12 sm:px-10 lg:py-16"
        style={{ fontFamily: "var(--font-geist-sans)" }}
      >
        <header className="flex flex-col gap-4">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-pink-200/70 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-pink-500 shadow-lg shadow-pink-200/70">
            Todo × Pomodoro
          </p>
          <h1 className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
            集中と進捗を一つの画面で。
          </h1>
          <p className="max-w-2xl text-slate-700">
            やることを洗い出し、25分の集中と5分の休憩を繰り返して
            着実に進めるシンプルなワークボードです。
          </p>
          <div className="flex flex-wrap gap-3 text-sm text-slate-600">
            <span className="rounded-full bg-white/70 px-3 py-1 shadow-sm">
              残タスク: {pendingCount} 件
            </span>
            <span className="rounded-full bg-white/70 px-3 py-1 shadow-sm">
              完了セッション: {sessionCount} 回
            </span>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col gap-4 rounded-3xl border border-white/40 bg-white/35 p-6 shadow-xl shadow-white/40 backdrop-blur-lg">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  タスク
                </p>
                <h2 className="text-xl font-semibold text-slate-900">
                  今日のやること
                </h2>
              </div>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl border border-white/40 bg-white/40 p-4 backdrop-blur">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addTask()}
                  placeholder="例: 仕様書をまとめる"
                  className="flex-1 rounded-xl border border-white/50 bg-white/70 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-pink-300/70 focus:outline-none focus:ring-2 focus:ring-pink-200/60"
                />
                <button
                  onClick={addTask}
                  className="inline-flex items-center justify-center rounded-xl bg-pink-300/90 px-4 py-3 text-sm font-semibold text-slate-900 shadow-[0_10px_40px_-12px] shadow-pink-300/70 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-pink-200/80"
                >
                  追加
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {tasks.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    まだタスクがありません。まずは1件追加してみましょう。
                  </p>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task.id}
                      className="group flex items-center gap-3 rounded-xl border border-white/40 bg-white/55 px-3 py-3 text-sm transition hover:border-pink-200/70 hover:bg-white/75"
                    >
                      <button
                        onClick={() => toggleTask(task.id)}
                        className={`h-5 w-5 rounded-full border text-[10px] font-bold ${
                          task.done
                            ? "border-emerald-300 bg-emerald-300 text-emerald-900"
                            : "border-slate-300 bg-white text-slate-500"
                        } flex items-center justify-center`}
                        aria-label="タスク完了切り替え"
                      >
                        {task.done ? "✓" : ""}
                      </button>
                      <span
                        className={`flex-1 ${
                          task.done
                            ? "text-slate-400 line-through"
                            : "text-slate-900"
                        }`}
                      >
                        {task.text}
                      </span>
                      <button
                        onClick={() => removeTask(task.id)}
                        className="rounded-full px-2 text-slate-400 opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                        aria-label="タスクを削除"
                      >
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-3xl border border-white/40 bg-white/35 p-6 shadow-xl shadow-white/40 backdrop-blur-lg">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  ポモドーロ
                </p>
                <h2 className="text-xl font-semibold text-slate-900">
                  {isBreak ? "休憩モード" : "集中モード"}
                </h2>
              </div>
              <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                {isBreak ? "5分休憩" : "25分集中"}
              </span>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/40 bg-white/45 p-6 text-center shadow-inner backdrop-blur">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-pink-100/60" />
              <div className="relative space-y-4">
                <div className="text-5xl font-semibold tracking-tight text-slate-900 sm:text-6xl">
                  {formatTime(secondsLeft)}
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className={`h-full rounded-full ${
                      isBreak
                        ? "bg-gradient-to-r from-emerald-300 to-cyan-300"
                        : "bg-gradient-to-r from-pink-300 via-rose-300 to-amber-200"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setIsRunning((prev) => !prev)}
                    className="rounded-xl bg-pink-300 px-4 py-2 text-sm font-semibold text-slate-900 shadow-[0_10px_40px_-12px] shadow-pink-300/80 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    {isRunning ? "一時停止" : "スタート"}
                  </button>
                  <button
                    onClick={resetTimer}
                    className="rounded-xl border border-blue-100/80 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-blue-200/90 hover:bg-white"
                  >
                    リセット
                  </button>
                  <button
                    onClick={skipPhase}
                    className="rounded-xl border border-blue-100/80 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-blue-200/90 hover:bg-white"
                  >
                    スキップ
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  集中が切れたら一度止めて、休憩に切り替えるのがおすすめです。
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
