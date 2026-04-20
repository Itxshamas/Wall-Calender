"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  StickyNote,
  Image as ImageIcon,
  Sparkles,
  RotateCcw,
  MoonStar,
  SunMedium,
} from "lucide-react";

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const HERO_IMAGES = [
  {
    title: "Spring Bloom",
    src: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80",
    accent: "from-rose-100 via-pink-50 to-orange-50",
  },
  {
    title: "Ocean Light",
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    accent: "from-sky-100 via-cyan-50 to-blue-50",
  },
  {
    title: "Forest Calm",
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    accent: "from-emerald-100 via-lime-50 to-green-50",
  },
];

function formatKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function toIsoDay(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sameDay(a?: Date | null, b?: Date | null) {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBetween(day: Date, start?: Date | null, end?: Date | null) {
  if (!start || !end) return false;

  const value = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  const startValue = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const endValue = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();

  return value > startValue && value < endValue;
}

function getMonthGrid(currentMonth: Date) {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells: { date: Date; currentMonth: boolean }[] = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    cells.push({
      date: new Date(year, month - 1, prevMonthDays - i),
      currentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      date: new Date(year, month, day),
      currentMonth: true,
    });
  }

  while (cells.length < 42) {
    const nextDay = cells.length - (startOffset + daysInMonth) + 1;
    cells.push({
      date: new Date(year, month + 1, nextDay),
      currentMonth: false,
    });
  }

  return cells;
}

function formatRange(start?: Date | null, end?: Date | null) {
  if (!start && !end) return "Select a date range";

  const formatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  if (start && !end) return `Start: ${formatter.format(start)}`;
  if (start && end) return `${formatter.format(start)} → ${formatter.format(end)}`;

  return "Select a date range";
}

export default function WallCalendarComponent() {
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [rangeStart, setRangeStart] = useState<Date | null>(null);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
  const [themeIndex, setThemeIndex] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const [monthMemo, setMonthMemo] = useState("");
  const [rangeTitle, setRangeTitle] = useState("");
  const [rangeNote, setRangeNote] = useState("");
  const [savedNotes, setSavedNotes] = useState<
    Record<string, { title: string; note: string }>
  >({});

  const monthKey = `${currentMonth.getFullYear()}-${currentMonth.getMonth()}`;
  const rangeKey =
    rangeStart && rangeEnd ? `${toIsoDay(rangeStart)}_${toIsoDay(rangeEnd)}` : "";
  const hero = HERO_IMAGES[themeIndex % HERO_IMAGES.length];

  useEffect(() => {
    const raw = localStorage.getItem("wall-calendar-state");
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw);
      setMonthMemo(parsed.monthMemos?.[monthKey] ?? "");
      setSavedNotes(parsed.rangeNotes ?? {});
      setIsDark(Boolean(parsed.isDark));
      setThemeIndex(parsed.themeIndex ?? 0);
    } catch {}
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem("wall-calendar-state");
    const parsed = raw ? JSON.parse(raw) : {};

    const next = {
      ...parsed,
      isDark,
      themeIndex,
      rangeNotes: savedNotes,
      monthMemos: {
        ...(parsed.monthMemos || {}),
        [monthKey]: monthMemo,
      },
    };

    localStorage.setItem("wall-calendar-state", JSON.stringify(next));
  }, [isDark, themeIndex, savedNotes, monthMemo, monthKey]);

  useEffect(() => {
    const raw = localStorage.getItem("wall-calendar-state");
    if (!raw) {
      setMonthMemo("");
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      setMonthMemo(parsed.monthMemos?.[monthKey] ?? "");
    } catch {
      setMonthMemo("");
    }
  }, [monthKey]);

  useEffect(() => {
    if (!rangeKey) {
      setRangeTitle("");
      setRangeNote("");
      return;
    }

    const existing = savedNotes[rangeKey];
    setRangeTitle(existing?.title ?? "");
    setRangeNote(existing?.note ?? "");
  }, [rangeKey, savedNotes]);

  const monthGrid = useMemo(() => getMonthGrid(currentMonth), [currentMonth]);

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(currentMonth);

  function goToPreviousMonth() {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }

  function goToNextMonth() {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }

  function resetSelection() {
    setRangeStart(null);
    setRangeEnd(null);
    setRangeTitle("");
    setRangeNote("");
  }

  function handleDayClick(day: Date) {
    const clicked = new Date(day.getFullYear(), day.getMonth(), day.getDate());

    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(clicked);
      setRangeEnd(null);
      return;
    }

    if (clicked.getTime() < rangeStart.getTime()) {
      setRangeEnd(rangeStart);
      setRangeStart(clicked);
      return;
    }

    setRangeEnd(clicked);
  }

  function saveRangeNote() {
    if (!rangeKey) return;

    setSavedNotes((prev) => ({
      ...prev,
      [rangeKey]: {
        title: rangeTitle.trim(),
        note: rangeNote.trim(),
      },
    }));
  }

  function clearRangeNote() {
    if (!rangeKey) return;

    setSavedNotes((prev) => {
      const copy = { ...prev };
      delete copy[rangeKey];
      return copy;
    });

    setRangeTitle("");
    setRangeNote("");
  }

  const selectedCount =
    rangeStart && rangeEnd
      ? Math.round(
          (new Date(
            rangeEnd.getFullYear(),
            rangeEnd.getMonth(),
            rangeEnd.getDate()
          ).getTime() -
            new Date(
              rangeStart.getFullYear(),
              rangeStart.getMonth(),
              rangeStart.getDate()
            ).getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1
      : rangeStart
      ? 1
      : 0;

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-gradient-to-br from-stone-100 via-amber-50 to-orange-100 p-4 text-stone-900 transition-colors dark:from-stone-950 dark:via-stone-900 dark:to-neutral-900 dark:text-stone-50 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 flex flex-col gap-3 rounded-[2rem] border border-white/60 bg-white/70 p-4 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.35em] text-stone-500 dark:text-stone-400">
                Interactive Wall Calendar
              </p>
              <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">{monthLabel}</h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setThemeIndex((prev) => (prev + 1) % HERO_IMAGES.length)}
                className="rounded-2xl border border-stone-200 bg-white/80 px-4 py-2 text-sm font-medium shadow-sm transition hover:scale-[1.02] dark:border-white/10 dark:bg-white/5"
              >
                <ImageIcon className="mr-2 inline h-4 w-4" />
                Rotate theme
              </button>

              <button
                onClick={() => setIsDark((prev) => !prev)}
                className="rounded-2xl border border-stone-200 bg-white/80 px-4 py-2 text-sm font-medium shadow-sm transition hover:scale-[1.02] dark:border-white/10 dark:bg-white/5"
              >
                {isDark ? (
                  <SunMedium className="mr-2 inline h-4 w-4" />
                ) : (
                  <MoonStar className="mr-2 inline h-4 w-4" />
                )}
                {isDark ? "Light" : "Dark"}
              </button>

              <button
                onClick={resetSelection}
                className="rounded-2xl border border-stone-200 bg-white/80 px-4 py-2 text-sm font-medium shadow-sm transition hover:scale-[1.02] dark:border-white/10 dark:bg-white/5"
              >
                <RotateCcw className="mr-2 inline h-4 w-4" />
                Reset
              </button>
            </div>
          </motion.div>

          <div className="grid gap-6 lg:grid-cols-[1.15fr_1.4fr_0.95fr]">
            <motion.div
              layout
              className={`overflow-hidden rounded-[2rem] border border-white/60 bg-gradient-to-br ${hero.accent} shadow-2xl dark:border-white/10 dark:from-white/10 dark:via-white/5 dark:to-white/[0.03]`}
            >
              <div className="relative h-full min-h-[280px] lg:min-h-[720px]">
                <img
                  src={hero.src}
                  alt={hero.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5" />
                    Wall calendar aesthetic
                  </div>
                  <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
                    {hero.title}
                  </h2>
                  <p className="mt-2 max-w-md text-sm leading-6 text-white/90">
                    A tactile-inspired calendar layout with a strong visual anchor,
                    range selection, and notes attached to the month.
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="overflow-hidden rounded-[2rem] border border-white/60 bg-white/75 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
              <div className="p-4 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <button
                    onClick={goToPreviousMonth}
                    className="rounded-2xl p-2 transition hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <div className="text-center">
                    <p className="text-sm font-medium uppercase tracking-[0.25em] text-stone-500 dark:text-stone-400">
                      Calendar Grid
                    </p>
                    <h3 className="mt-1 text-xl font-semibold">{monthLabel}</h3>
                  </div>

                  <button
                    onClick={goToNextMonth}
                    className="rounded-2xl p-2 transition hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>

                <div className="mb-4 grid grid-cols-7 gap-2">
                  {WEEK_DAYS.map((day) => (
                    <div
                      key={day}
                      className="py-2 text-center text-xs font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={monthKey}
                    initial={{ opacity: 0, rotateX: -8, y: 8 }}
                    animate={{ opacity: 1, rotateX: 0, y: 0 }}
                    exit={{ opacity: 0, rotateX: 8, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="grid grid-cols-7 gap-2"
                  >
                    {monthGrid.map(({ date, currentMonth: inMonth }) => {
                      const isToday = sameDay(date, today);
                      const isStart = sameDay(date, rangeStart);
                      const isEnd = sameDay(date, rangeEnd);
                      const inRange = isBetween(date, rangeStart, rangeEnd);
                      const isSingle = isStart && !rangeEnd;
                      const noteExists = Object.keys(savedNotes).some((key) =>
                        key.includes(toIsoDay(date))
                      );

                      return (
                        <button
                          key={formatKey(date)}
                          type="button"
                          onClick={() => handleDayClick(date)}
                          className={[
                            "group relative min-h-[74px] rounded-2xl border p-2 text-left transition-all sm:min-h-[88px]",
                            inMonth
                              ? "border-stone-200/80 bg-stone-50/90 hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-white/[0.04]"
                              : "border-transparent bg-stone-100/50 text-stone-400 dark:bg-white/[0.02] dark:text-stone-500",
                            (isStart || isEnd || isSingle) &&
                              "border-stone-900 bg-stone-900 text-white shadow-lg dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900",
                            inRange &&
                              "border-amber-200 bg-amber-100/80 text-stone-900 dark:border-amber-300/30 dark:bg-amber-200/10 dark:text-amber-50",
                            isToday && !isStart && !isEnd && !inRange &&
                              "ring-2 ring-stone-300 dark:ring-stone-600",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        >
                          <div className="flex items-start justify-between">
                            <span className="text-sm font-semibold">{date.getDate()}</span>
                            {noteExists ? (
                              <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-medium dark:bg-white/10">
                                note
                              </span>
                            ) : null}
                          </div>

                          <div className="mt-6">
                            {isStart ? (
                              <span className="rounded-full bg-white/20 px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-current">
                                Start
                              </span>
                            ) : null}
                            {isEnd ? (
                              <span className="rounded-full bg-white/20 px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-current">
                                End
                              </span>
                            ) : null}
                            {inRange ? (
                              <span className="text-[10px] font-medium uppercase tracking-wide text-stone-600 dark:text-amber-100">
                                In range
                              </span>
                            ) : null}
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>

                <div className="mt-5 rounded-[1.5rem] border border-stone-200/80 bg-stone-50 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.25em] text-stone-500 dark:text-stone-400">
                        Selected Range
                      </p>
                      <p className="mt-1 text-sm font-semibold sm:text-base">
                        {formatRange(rangeStart, rangeEnd)}
                      </p>
                    </div>
                    <div className="rounded-full bg-white px-3 py-1 text-sm font-medium shadow-sm dark:bg-white/10">
                      {selectedCount} day{selectedCount === 1 ? "" : "s"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/60 bg-white/75 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
              <div className="flex h-full flex-col p-4 sm:p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-2xl bg-stone-900 p-2 text-white dark:bg-stone-100 dark:text-stone-900">
                    <StickyNote className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.25em] text-stone-500 dark:text-stone-400">
                      Notes Section
                    </p>
                    <h3 className="text-xl font-semibold">Month + Range Notes</h3>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium">Monthly memo</label>
                    <textarea
                      placeholder="Jot down reminders, goals, or highlights for this month..."
                      value={monthMemo}
                      onChange={(e) => setMonthMemo(e.target.value)}
                      className="min-h-[120px] w-full rounded-2xl border border-stone-200 bg-white/80 p-3 outline-none transition focus:ring-2 focus:ring-stone-300 dark:border-white/10 dark:bg-white/[0.04]"
                    />
                  </div>

                  <div className="rounded-[1.5rem] border border-dashed border-stone-300 p-4 dark:border-white/10">
                    <div className="mb-3">
                      <p className="text-sm font-semibold">Range-specific note</p>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        Save a note for the currently selected date range.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <input
                        placeholder="Title (e.g. Vacation, Sprint, Exams)"
                        value={rangeTitle}
                        onChange={(e) => setRangeTitle(e.target.value)}
                        disabled={!rangeKey}
                        className="w-full rounded-2xl border border-stone-200 bg-white/80 p-3 outline-none transition focus:ring-2 focus:ring-stone-300 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.04]"
                      />

                      <textarea
                        placeholder={
                          rangeKey
                            ? "Write a note for this selected range..."
                            : "Select a start and end date first"
                        }
                        value={rangeNote}
                        onChange={(e) => setRangeNote(e.target.value)}
                        disabled={!rangeKey}
                        className="min-h-[150px] w-full rounded-2xl border border-stone-200 bg-white/80 p-3 outline-none transition focus:ring-2 focus:ring-stone-300 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.04]"
                      />

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={saveRangeNote}
                          disabled={!rangeKey}
                          className="rounded-2xl bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-stone-100 dark:text-stone-900"
                        >
                          Save note
                        </button>

                        <button
                          onClick={clearRangeNote}
                          disabled={!rangeKey}
                          className="rounded-2xl border border-stone-200 bg-white/80 px-4 py-2 text-sm font-medium transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.04]"
                        >
                          Clear range note
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-[1.5rem] bg-stone-900 p-4 text-white dark:bg-stone-100 dark:text-stone-900">
                  <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/70 dark:text-stone-600">
                    Extra polish
                  </p>
                  <div className="mt-2 space-y-2 text-sm text-white/90 dark:text-stone-700">
                    <p>• LocalStorage persistence for notes and theme</p>
                    <p>• Range highlight with clear start/end states</p>
                    <p>• Mobile-first stacked layout</p>
                    <p>• Smooth month transition animation</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}