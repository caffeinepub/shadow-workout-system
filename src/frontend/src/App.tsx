import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useCompleteWorkout, useGetStats } from "./hooks/useQueries";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-dvh bg-background font-rajdhani">
        <ShadowWorkoutApp />
        <Toaster
          theme="dark"
          toastOptions={{
            style: {
              background: "oklch(0.11 0.02 285)",
              border: "1px solid oklch(0.62 0.22 295 / 0.5)",
              color: "oklch(0.95 0.02 290)",
            },
          }}
        />
      </div>
    </QueryClientProvider>
  );
}

function getCoachMessage(level: number): string {
  if (level < 3) return "You are still weak. Keep training.";
  if (level <= 5) return "You're improving. Don't stop.";
  return "You are becoming stronger like Jin-Woo.";
}

function getCoachMood(level: number): "weak" | "improving" | "strong" {
  if (level < 3) return "weak";
  if (level <= 5) return "improving";
  return "strong";
}

const WORKOUT_TYPES = [
  { key: "pushups", label: "Pushups", icon: "⚔" },
  { key: "squats", label: "Squats", icon: "⚔" },
  { key: "situps", label: "Situps", icon: "⚔" },
] as const;

function ShadowWorkoutApp() {
  const { data: stats, isLoading } = useGetStats();
  const { mutate: completeWorkout, isPending } = useCompleteWorkout();
  const [loadingWorkout, setLoadingWorkout] = useState<string | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const prevLevelRef = useRef<number | null>(null);

  const level = stats ? Number(stats.level) : 1;
  const xp = stats ? Number(stats.xp) : 0;
  const xpInLevel = xp % 100;
  const xpNeeded = 100;
  const xpProgress = (xpInLevel / xpNeeded) * 100;

  const workoutCounts = stats
    ? {
        pushups: Number(stats.workoutTypes.pushups),
        squats: Number(stats.workoutTypes.squats),
        situps: Number(stats.workoutTypes.situps),
      }
    : { pushups: 0, squats: 0, situps: 0 };

  // Penalty: more than 24h since last workout
  const showPenalty =
    stats?.lastWorkoutTime !== undefined &&
    stats.lastWorkoutTime !== null &&
    Date.now() - Number(stats.lastWorkoutTime) / 1_000_000 >
      24 * 60 * 60 * 1000;

  useEffect(() => {
    if (prevLevelRef.current !== null && level > prevLevelRef.current) {
      setShowLevelUp(true);
      toast.success(`⚡ LEVEL UP! You reached Level ${level}!`, {
        duration: 3000,
      });
      const t = setTimeout(() => setShowLevelUp(false), 2000);
      return () => clearTimeout(t);
    }
    prevLevelRef.current = level;
  }, [level]);

  function handleWorkout(workoutType: string) {
    setLoadingWorkout(workoutType);
    completeWorkout(workoutType, {
      onSettled: () => setLoadingWorkout(null),
      onError: () => toast.error("Failed to record workout."),
    });
  }

  const coachMood = getCoachMood(level);
  const coachMsg = getCoachMessage(level);

  return (
    <div className="flex flex-col min-h-dvh max-w-[430px] mx-auto px-4 pb-8">
      {/* Header */}
      <header className="pt-8 pb-4 text-center">
        <div className="inline-flex items-center gap-2 mb-1">
          <span className="text-2xl">🌑</span>
          <h1
            className="font-orbitron font-black text-lg tracking-[0.2em] uppercase text-glow-purple-lg"
            style={{ color: "oklch(0.78 0.2 295)" }}
          >
            Shadow Workout
          </h1>
          <span className="text-2xl">🌑</span>
        </div>
        <p
          className="font-orbitron text-xs tracking-[0.35em] uppercase"
          style={{ color: "oklch(0.55 0.1 295)" }}
        >
          System
        </p>
        <div
          className="mt-3 h-px w-full"
          style={{
            background:
              "linear-gradient(90deg, transparent, oklch(0.62 0.22 295 / 0.6), transparent)",
          }}
        />
      </header>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2
              className="animate-spin"
              style={{ color: "oklch(0.62 0.22 295)", width: 40, height: 40 }}
            />
            <p
              className="font-orbitron text-xs tracking-widest"
              style={{ color: "oklch(0.55 0.1 295)" }}
            >
              LOADING SYSTEM...
            </p>
          </div>
        </div>
      ) : (
        <main className="flex-1 flex flex-col gap-4">
          {/* Level Up Overlay */}
          <AnimatePresence>
            {showLevelUp && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1.05 }}
                exit={{ opacity: 0, scale: 1.2 }}
                transition={{ duration: 0.4 }}
                className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
              >
                <div
                  className="font-orbitron font-black text-5xl text-glow-purple-lg animate-pulse-glow px-8 py-6 rounded-xl"
                  style={{
                    color: "oklch(0.9 0.25 295)",
                    background: "oklch(0.08 0.015 290 / 0.85)",
                    border: "2px solid oklch(0.62 0.22 295 / 0.8)",
                    boxShadow:
                      "0 0 40px oklch(0.62 0.22 295 / 0.8), 0 0 80px oklch(0.62 0.22 295 / 0.4)",
                  }}
                >
                  LEVEL UP!
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stats Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-xl p-5 border-glow glow-purple-lg"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.12 0.03 285), oklch(0.09 0.02 290))",
            }}
            data-ocid="stats.card"
          >
            {/* Level display */}
            <div className="text-center mb-4">
              <div
                className="font-orbitron font-black text-6xl tracking-wider text-glow-purple-lg"
                style={{ color: "oklch(0.85 0.22 295)" }}
              >
                {level}
              </div>
              <div
                className="font-orbitron text-xs tracking-[0.3em] uppercase mt-1"
                style={{ color: "oklch(0.55 0.12 295)" }}
              >
                LEVEL
              </div>
            </div>

            {/* XP info */}
            <div className="flex justify-between items-center mb-2">
              <span
                className="font-rajdhani font-semibold text-sm tracking-widest uppercase"
                style={{ color: "oklch(0.6 0.1 295)" }}
              >
                XP
              </span>
              <span
                className="font-orbitron text-sm"
                style={{ color: "oklch(0.8 0.18 295)" }}
              >
                {xpInLevel}{" "}
                <span style={{ color: "oklch(0.5 0.08 290)" }}>
                  / {xpNeeded}
                </span>
              </span>
            </div>

            {/* XP Progress bar */}
            <div
              className="relative h-3 rounded-full overflow-hidden"
              style={{ background: "oklch(0.15 0.03 285)" }}
              data-ocid="stats.panel"
            >
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, oklch(0.5 0.2 295), oklch(0.7 0.25 290))",
                  boxShadow: "0 0 10px oklch(0.62 0.22 295 / 0.8)",
                }}
                initial={{ width: "0%" }}
                animate={{ width: `${xpProgress}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>

            <div
              className="mt-2 text-right font-orbitron text-xs"
              style={{ color: "oklch(0.45 0.08 290)" }}
            >
              TOTAL XP: {xp}
            </div>
          </motion.div>

          {/* AI Coach Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-xl p-4 border-glow glow-purple"
            style={{
              background: "oklch(0.1 0.025 285)",
              borderColor:
                coachMood === "strong"
                  ? "oklch(0.75 0.2 295 / 0.7)"
                  : coachMood === "improving"
                    ? "oklch(0.62 0.22 295 / 0.5)"
                    : "oklch(0.45 0.15 295 / 0.4)",
            }}
            data-ocid="coach.panel"
          >
            <div className="flex items-start gap-3">
              <div
                className="text-3xl animate-pulse-glow"
                style={{
                  filter: "drop-shadow(0 0 8px oklch(0.62 0.22 295 / 0.8))",
                }}
              >
                {coachMood === "strong"
                  ? "👁"
                  : coachMood === "improving"
                    ? "🔮"
                    : "💀"}
              </div>
              <div>
                <div
                  className="font-orbitron text-xs tracking-[0.2em] uppercase mb-1"
                  style={{ color: "oklch(0.55 0.12 295)" }}
                >
                  AI COACH
                </div>
                <p
                  className="font-rajdhani font-semibold text-base leading-snug"
                  style={{ color: "oklch(0.88 0.08 290)" }}
                >
                  &ldquo;{coachMsg}&rdquo;
                </p>
              </div>
            </div>
          </motion.div>

          {/* Penalty Panel */}
          <AnimatePresence>
            {showPenalty && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.4 }}
                className="rounded-xl p-4 border-glow-red glow-red"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.1 0.04 25), oklch(0.08 0.02 25))",
                }}
                data-ocid="penalty.panel"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">⚠️</span>
                  <span
                    className="font-orbitron font-black text-sm tracking-widest uppercase"
                    style={{ color: "oklch(0.75 0.22 25)" }}
                  >
                    PENALTY SYSTEM
                  </span>
                </div>
                <p
                  className="font-rajdhani font-semibold text-base"
                  style={{ color: "oklch(0.85 0.1 25)" }}
                >
                  You have missed your training. Do 20 extra squats now.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Workout Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col gap-3"
          >
            <div
              className="font-orbitron text-xs tracking-[0.3em] uppercase text-center mb-1"
              style={{ color: "oklch(0.45 0.1 295)" }}
            >
              — DAILY MISSIONS —
            </div>

            {WORKOUT_TYPES.map((workout, i) => {
              const isLoading = loadingWorkout === workout.key && isPending;
              const count = workoutCounts[workout.key];
              return (
                <motion.button
                  key={workout.key}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={isPending}
                  onClick={() => handleWorkout(workout.key)}
                  className="relative w-full rounded-xl py-4 px-5 font-rajdhani font-bold text-lg tracking-wider uppercase transition-all duration-200 overflow-hidden"
                  style={{
                    background: isLoading
                      ? "oklch(0.2 0.06 295)"
                      : "linear-gradient(135deg, oklch(0.15 0.04 285), oklch(0.12 0.03 290))",
                    border: "1px solid oklch(0.62 0.22 295 / 0.5)",
                    color: "oklch(0.9 0.15 295)",
                    boxShadow: isLoading
                      ? "0 0 20px oklch(0.62 0.22 295 / 0.5)"
                      : "0 0 10px oklch(0.62 0.22 295 / 0.2)",
                    opacity: isPending && !isLoading ? 0.6 : 1,
                  }}
                  data-ocid={`workout.button.${i + 1}`}
                >
                  {/* Animated background on hover */}
                  <div
                    className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.18 0.06 295 / 0.5), oklch(0.22 0.08 290 / 0.3))",
                    }}
                  />
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {isLoading ? (
                        <Loader2
                          className="animate-spin"
                          style={{
                            width: 20,
                            height: 20,
                            color: "oklch(0.62 0.22 295)",
                          }}
                        />
                      ) : (
                        <span
                          className="text-xl"
                          style={{
                            filter:
                              "drop-shadow(0 0 6px oklch(0.62 0.22 295 / 0.8))",
                          }}
                        >
                          {workout.icon}
                        </span>
                      )}
                      <span>Complete {workout.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className="font-orbitron text-sm"
                        style={{ color: "oklch(0.7 0.2 295)" }}
                      >
                        +10 XP
                      </span>
                      {count > 0 && (
                        <span
                          className="font-orbitron text-xs px-2 py-0.5 rounded-full"
                          style={{
                            background: "oklch(0.62 0.22 295 / 0.2)",
                            color: "oklch(0.75 0.18 295)",
                            border: "1px solid oklch(0.62 0.22 295 / 0.3)",
                          }}
                        >
                          ×{count}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Workout Stats Row */}
          {stats && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-3 gap-2 mt-1"
            >
              {WORKOUT_TYPES.map((w) => (
                <div
                  key={w.key}
                  className="rounded-lg py-3 text-center"
                  style={{
                    background: "oklch(0.1 0.02 285)",
                    border: "1px solid oklch(0.22 0.06 290)",
                  }}
                >
                  <div
                    className="font-orbitron font-black text-xl"
                    style={{ color: "oklch(0.75 0.18 295)" }}
                  >
                    {workoutCounts[w.key]}
                  </div>
                  <div
                    className="font-rajdhani text-xs uppercase tracking-wider mt-0.5"
                    style={{ color: "oklch(0.45 0.08 290)" }}
                  >
                    {w.label}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </main>
      )}

      {/* Footer */}
      <footer className="mt-8 text-center pb-2">
        <div
          className="h-px w-full mb-3"
          style={{
            background:
              "linear-gradient(90deg, transparent, oklch(0.62 0.22 295 / 0.3), transparent)",
          }}
        />
        <p className="text-xs" style={{ color: "oklch(0.35 0.06 290)" }}>
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noreferrer"
            className="hover:underline"
            style={{ color: "oklch(0.5 0.12 295)" }}
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
