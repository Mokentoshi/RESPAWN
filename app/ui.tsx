"use client";
import React, { useEffect, useRef, useState as state } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { create } from "zustand";
import { motion, MotionConfig } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  format,
  parseISO,
  addMonths,
  addDays,
  startOfWeek,
  startOfMonth,
  endOfMonth,
} from "date-fns";
import { ru } from "date-fns/locale";
import {
  Bookmark,
  Search,
  Bell,
  User,
  Sun,
  Moon,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  CalendarDays,
  ChevronDown,
  Menu,
  X,
  Play,
  Pause,
  Plus,
  Check,
  Star,
  Grid2X2,
  List,
  ArrowUp,
  Flame,
  Gamepad2,
  SlidersHorizontal,
  Heart,
  Download,
  Share2,
  Send,
  Link2,
  Trash2,
  Eye,
  ArrowLeft,
} from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import {
  sections,
  posts,
  games,
  categories,
  genres,
  platforms,
  score,
  grades,
  Game,
  Post,
} from "./data";
const initial = {
  light: false,
  marks: [] as string[],
  wish: [] as string[],
  finished: [] as string[],
  library: [] as string[],
  history: [] as string[],
  queries: [] as string[],
  prefs: [] as string[],
  custom: [] as Post[],
  catalog: [] as Game[],
  seen: [] as string[],
  progress: {} as Record<string, number>,
  cookies: false,
  font: 19,
  focus: false,
};
type Local = typeof initial;
const use = createStore();
function createStore() {
  return create<Local & { popup: string; ready: boolean; error: string }>(
    () => ({ ...initial, popup: "", ready: false, error: "" }),
  );
}
function save(p: Partial<Local>) {
  const { ready, popup, error, ...data } = use.getState();
  if (!ready) return;
  try {
    localStorage.setItem("respawn-v1", JSON.stringify({ ...data, ...p }));
    use.setState({ ...p, error: "" });
  } catch {
    use.setState({
      error: "Не удалось сохранить. Проверьте доступ и место в браузере.",
    });
  }
}
const popup = (popup: string) => use.setState({ popup });
const toggle = (a: string[], v: string) =>
  a.includes(v) ? a.filter((x) => x !== v) : [v, ...a];
function all<T extends { id: string }>(base: T[], custom: T[]) {
  return [...custom, ...base.filter((x) => !custom.some((y) => x.id === y.id))];
}
function data() {
  const s = use();
  return {
    s,
    ps: all(posts, s.custom).filter((p) => !p.draft),
    gs: all(games, s.catalog),
  };
}
const dt = (d: string) => format(parseISO(d), "d MMM yyyy", { locale: ru }),
  iso = (d: Date) => format(d, "yyyy-MM-dd"),
  time = (p: Post) =>
    Math.max(1, Math.ceil((p.body.length + p.lead.length) / 750)) + " мин",
  nav = Object.entries(sections);
const read = (p: Post) =>
  p.id.startsWith("u") ? "/editor/?read=" + p.id : "/read/" + p.id + "/";
const game = (g: Game) =>
  g.id.startsWith("u") ? "/games/?id=" + g.id : "/game/" + g.id + "/";
const brands = [
  "Steam",
  "PlayStation",
  "Xbox",
  "Nintendo",
  "Epic Games",
  "GOG",
  "Ubisoft Connect",
];
const shops = [
  "store.steampowered.com",
  "store.playstation.com",
  "www.xbox.com",
  "www.nintendo.com",
  "store.epicgames.com",
  "www.gog.com",
  "ubisoftconnect.com",
];
function Logo() {
  return (
    <Link className="logo" href="/">
      <img src="/mark.svg" alt="" />
      RESPAWN
    </Link>
  );
}
function Picture({
  i,
  shape = "",
  high = false,
}: {
  i: number;
  shape?: string;
  high?: boolean;
}) {
  return (
    <picture>
      {!shape && <source srcSet={"/" + i + ".avif"} type="image/avif" />}
      <img
        src={"/" + i + shape + ".webp"}
        loading={high ? "eager" : "lazy"}
        fetchPriority={high ? "high" : "auto"}
        alt="Концептуальная ИИ-иллюстрация"
      />
    </picture>
  );
}
function Saved({ id }: { id: string }) {
  const m = use((x) => x.marks);
  return (
    <button
      className="bookmark"
      aria-label="Закладка"
      aria-pressed={m.includes(id)}
      onClick={() => save({ marks: toggle(m, id) })}
    >
      <Bookmark fill={m.includes(id) ? "currentColor" : "none"} />
    </button>
  );
}
function Navs({ start = 0, end = 8 }: { start?: number; end?: number }) {
  const path = usePathname();
  return (
    <>
      {nav.slice(start, end).map(([k, n]) => (
        <Link
          aria-current={path.split("/")[1] === k ? "page" : undefined}
          key={k}
          href={"/" + k + "/"}
        >
          {n}
        </Link>
      ))}
    </>
  );
}
function PlatformLinks() {
  return (
    <div className="brands">
      {brands.map((b, i) => (
        <a key={b} href={"https://" + shops[i]} title={b}>
          <span>{b}</span>
        </a>
      ))}
    </div>
  );
}
function Mode() {
  const light = use((x) => x.light);
  return (
    <button
      aria-label="Сменить тему"
      onClick={() => {
        const swap = () => save({ light: !light });
        if (
          document.startViewTransition &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          document.startViewTransition(swap);
        else swap();
      }}
    >
      {light ? <Moon /> : <Sun />}
    </button>
  );
}
function Modal({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector("input")?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      data-lenis-prevent
      aria-label={title}
      ref={ref}
      onCancel={() => popup("")}
      onClick={(e) => {
        if (e.target === ref.current) popup("");
      }}
    >
      <div className="stack">
        <div className="between">
          <h2>{title}</h2>
          <button aria-label="Закрыть" onClick={() => popup("")}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Palette() {
  const { s, ps, gs } = data(),
    [q, Q] = state(""),
    [i, I] = state(0),
    ref = useRef<HTMLDivElement>(null);
  const list = [
    ...nav.map(([k, n]) => [n, "/" + k + "/"]),
    ...gs.map((g) => [g.name + " · " + g.genre, game(g)]),
    ...ps.map((p) => [p.title + " · " + p.cat + " " + p.tags, read(p)]),
  ].filter(([n]) => n.toLowerCase().includes(q.toLowerCase()));
  useEffect(() => {
    ref.current?.children[i]?.scrollIntoView({ block: "nearest" });
  }, [i]);
  return (
    <>
      <input
        aria-label="Поиск"
        placeholder="Игры, статьи, разделы…"
        value={q}
        onChange={(e) => {
          Q(e.target.value);
          I(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            (ref.current?.children[i] as HTMLElement)?.click();
          }
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            I(
              Math.max(
                0,
                Math.min(list.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)),
              ),
            );
          }
        }}
      />
      {!q && (
        <div className="flex flex-wrap gap-3">
          {s.queries.map((x) => (
            <button key={x} onClick={() => Q(x)}>
              {x}
            </button>
          ))}
        </div>
      )}
      <div ref={ref}>
        {list.map(([n, h], j) => {
          const a = n.toLowerCase().indexOf(q.toLowerCase());
          return (
            <Link
              key={h}
              className={"line " + (i === j ? "on" : "")}
              href={h}
              onClick={() => {
                if (q.trim())
                  save({
                    queries: [q, ...s.queries.filter((x) => x !== q)].slice(
                      0,
                      6,
                    ),
                  });
                popup("");
              }}
            >
              <span>
                {n.slice(0, a)}
                <mark>{n.slice(a, a + q.length)}</mark>
                {n.slice(a + q.length)}
              </span>
              <ArrowUpRight />
            </Link>
          );
        })}
      </div>
      {!list.length && <p>Совпадений нет</p>}
    </>
  );
}
function Ticker() {
  const { ps } = data(),
    [n, N] = state(0),
    [run, R] = state(false);
  useEffect(() => {
    R(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (run) {
      const id = setInterval(() => N((n) => n + 1), 6500);
      return () => clearInterval(id);
    }
  }, [run]);
  const p = ps.filter((x) => x.cat === "Новости").concat(ps)[n % ps.length];
  return p ? (
    <div className="ticker flex items-center">
      <strong>
        <Flame />В центре внимания
      </strong>
      <Link key={n} href={read(p)}>
        {p.title}
      </Link>
      <button aria-label={run ? "Пауза" : "Продолжить"} onClick={() => R(!run)}>
        {run ? <Pause /> : <Play />}
      </button>
      <button aria-label="Следующий заголовок" onClick={() => N(n + 1)}>
        <ChevronRight />
      </button>
    </div>
  ) : null;
}
function Notice() {
  const { s, ps } = data();
  return (
    <>
      <button
        className="chip"
        onClick={() => save({ seen: ps.map((p) => p.id) })}
      >
        Отметить все прочитанными
      </button>
      {ps
        .filter((p) => !s.seen.includes(p.id))
        .map((p) => (
          <Link className="line" key={p.id} href={read(p)}>
            {p.title}
          </Link>
        ))}
      {ps.every((p) => s.seen.includes(p.id)) && <p>Новых материалов нет</p>}
    </>
  );
}
export function Shell({ children }: { children: React.ReactNode }) {
  const { s, ps, gs } = data(),
    path = usePathname(),
    [menu, M] = state(false),
    [date, D] = state(""),
    [pct, P] = state(0);
  useEffect(() => {
    try {
      use.setState({
        ...JSON.parse(localStorage.getItem("respawn-v1") || "{}"),
        ready: true,
        popup: "",
      });
    } catch {
      use.setState({ ready: true, error: "Хранилище недоступно" });
    }
    D(format(new Date(), "EEEE, d MMMM", { locale: ru }));
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        popup("Поиск");
      }
      if (e.key === "Escape") M(false);
    };
    window.addEventListener("keydown", key);
    const done = () => P(100);
    P(60);
    if (document.readyState === "complete") done();
    else window.addEventListener("load", done);
    const lenis = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? null
      : new Lenis({ autoRaf: true, anchors: { offset: -110 } });
    return () => {
      lenis?.destroy();
      window.removeEventListener("keydown", key);
      window.removeEventListener("load", done);
    };
  }, []);
  useEffect(() => {
    popup("");
    M(false);
  }, [path]);
  const unseen = ps.filter((p) => !s.seen.includes(p.id)).length;
  return (
    <MotionConfig reducedMotion="user">
      <div className={"site " + (s.light ? "light" : "")} id="top">
        {pct < 100 && (
          <div className="load">
            <img src="/mark.svg" alt="RESPAWN" />
            {pct}%<i style={{ width: pct + "%" }} />
          </div>
        )}
        <div className="info">
          <div className="wrap between">
            <span>{date}</span>
            <button onClick={() => popup("Уведомления")}>
              <i />
              Новые материалы · {unseen}
            </button>
            <span>Демо-режим</span>
            <Link href="/calendar/">
              <CalendarDays />
              Календарь релизов
            </Link>
            <Mode />
          </div>
        </div>
        <header>
          <div className="wrap between">
            <Logo />
            <nav>
              <Navs />
            </nav>
            <div className="tools">
              <button onClick={() => popup("Поиск")} aria-label="Поиск">
                <Search />
              </button>
              <Link href="/saved/" aria-label="Закладки">
                <Bookmark />
              </Link>
              <button
                className="bell"
                onClick={() => popup("Уведомления")}
                aria-label="Уведомления"
              >
                <Bell />
                {!!unseen && <i />}
              </button>
              <Link className="avatar" href="/profile/" aria-label="Профиль">
                <User />
              </Link>
              <button
                aria-label="Меню"
                aria-expanded={menu}
                onClick={() => M(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </div>
          {menu && (
            <div className="mega" data-lenis-prevent onClick={() => M(false)}>
              <div className="wrap grid3">
                <div className="links">
                  <Navs end={14} />
                </div>
                <div>
                  <h3>Платформы</h3>
                  {platforms.map((x) => (
                    <a className="line" href={"/games/?platform=" + x} key={x}>
                      {x}
                      <ArrowUpRight />
                    </a>
                  ))}
                  <PlatformLinks />
                </div>
                <div>
                  <h3>Выбор редакции</h3>
                  {gs.slice(0, 3).map((g) => (
                    <Link className="line" href={game(g)} key={g.id}>
                      <Picture i={g.img} shape="s" />
                      {g.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </header>
        {s.error && <p role="alert">{s.error}</p>}
        <div className="wrap" onClick={() => M(false)}>
          <Ticker />
          {children}
        </div>
        <footer>
          <div className="wrap">
            <div className="between">
              <Logo />
              <Mode />
              <a href="#top">
                Наверх <ArrowUp />
              </a>
            </div>
            <div className="foot">
              {[
                ["Медиа", 0, 2, 3, 4],
                ["Игры", 1, 7, 9],
                ["Сообщество", 5, 8, 10],
                ["Платформы"],
                ["О проекте", 13, 12],
              ].map(([t, ...nums]) => (
                <div key={t}>
                  <b>{t}</b>
                  {nums.map((i) => (
                    <Navs key={i} start={+i} end={+i + 1} />
                  ))}
                  {t === "Платформы" && <PlatformLinks />}
                  {t === "О проекте" && (
                    <>
                      <Link href="/about/#contacts">Контакты</Link>
                      <Link href="/about/#legal">Правовая информация</Link>
                      <button onClick={() => popup("Cookies")}>Cookies</button>
                    </>
                  )}
                  {t === "Сообщество" && (
                    <div className="flex gap-4">
                      <a
                        aria-label="Поделиться в Telegram"
                        href={
                          "https://t.me/share/url?url=" +
                          encodeURIComponent(
                            typeof window === "undefined" ? "" : location.href,
                          )
                        }
                        suppressHydrationWarning
                      >
                        <Send />
                      </a>
                      <button
                        aria-label="Скопировать адрес"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(location.href);
                            popup("Адрес скопирован");
                          } catch {
                            popup("Скопируйте адрес из браузера");
                          }
                        }}
                      >
                        <Link2 />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div aria-hidden="true" className="giant">
              RESPAWN
            </div>
            <small>
              Независимый демонстрационный медиапроект · Все иллюстрации —
              концепт-арт ИИ, не скриншоты. Авторы и рейтинги вымышлены.
            </small>
          </div>
        </footer>
        {s.popup && (
          <Modal title={s.popup.startsWith("v:") ? "Медиацентр" : s.popup}>
            {s.popup === "Поиск" ? (
              <Palette />
            ) : s.popup === "Уведомления" ? (
              <Notice />
            ) : s.popup === "Cookies" ? (
              <>
                <p>
                  Рекламных cookies нет. Профиль хранится в localStorage. Можно
                  запомнить, что вы ознакомились с условиями.
                </p>
                <button
                  className="btn"
                  onClick={() => save({ cookies: !s.cookies })}
                >
                  {s.cookies ? "Забыть выбор" : "Запомнить выбор"}
                </button>
              </>
            ) : s.popup.startsWith("v:") ? (
              <Film i={Number(s.popup.slice(2))} />
            ) : (
              <p>{s.popup}</p>
            )}
          </Modal>
        )}
      </div>
    </MotionConfig>
  );
}
function Ring({ p }: { p: Post }) {
  return (
    <span
      className="ring"
      style={{ "--v": Number(score(p)) * 36 + "deg" } as React.CSSProperties}
    >
      {score(p)}
    </span>
  );
}
function Card({ p }: { p: Post }) {
  const { gs } = data(),
    g = gs.find((g) => g.id === p.game);
  return (
    <motion.article layout="position" className="tile">
      <Link href={read(p)}>
        <div className="pic">
          <Picture i={p.img} />
          {!!grades(p).length && <Ring p={p} />}
        </div>
        <small>
          {p.cat}　/　{time(p)}
        </small>
        <h3>{p.title}</h3>
        {!!grades(p).length && g && (
          <p>
            {g.name} · {g.genre} · {g.platforms.join(" / ")}
            <br />
            {p.lead}
          </p>
        )}
      </Link>
      <Saved id={p.id} />
    </motion.article>
  );
}
function Cards({ list }: { list: Post[] }) {
  return list.length ? (
    <div className="grid3">
      {list.map((p) => (
        <Card p={p} key={p.id} />
      ))}
    </div>
  ) : (
    <p className="empty">Нет подходящих материалов</p>
  );
}
function Hero() {
  const { ps, gs } = data(),
    [i, I] = state(0),
    stories = ps.slice(0, 4),
    p = stories[i % stories.length],
    g = gs.find((x) => x.id === "3776320");
  if (!p) return <p>Пока нет публикаций</p>;
  return (
    <div className="hero">
      <div
        className="lead"
        onPointerMove={(e) => {
          if (e.pointerType === "mouse")
            e.currentTarget.style.setProperty(
              "--shift",
              (e.clientX - window.innerWidth / 2) * 0.012 + "px",
            );
        }}
      >
        <div className="scene" key={p.id}>
          <Picture i={p.img} high />
        </div>
        <div className="between">
          <span className="tag">Выбор редакции</span>
          <span className="issue">ВЫПУСК　/　01</span>
        </div>
        <div className="cover" key={"a" + p.id}>
          <small>
            {p.cat} <span> / </span> {p.author} <span> / </span> {dt(p.date)}{" "}
            <span> / </span> {time(p)}
          </small>
          <h1>{p.title}</h1>
        </div>
        <div className="between controls">
          <Link className="btn" href={read(p)}>
            Читать материал <ArrowUpRight />
          </Link>
          <div className="steps">
            {stories.map((x, j) => (
              <button
                key={x.id}
                aria-label={"Сюжет " + (j + 1)}
                aria-pressed={i === j}
                onClick={() => I(j)}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              aria-label="Назад"
              onClick={() => I((i + stories.length - 1) % stories.length)}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Далее"
              onClick={() => I((i + 1) % stories.length)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
      <aside>
        {stories
          .filter((x) => x !== p)
          .slice(0, 2)
          .map((x) => (
            <Link key={x.id} className="sideStory" href={read(x)}>
              <Picture high i={x.img} />
              <small>{x.cat}</small>
              <h2>{x.title}</h2>
            </Link>
          ))}
        {g && (
          <Link className="release" href={game(g)}>
            <Picture i={g.img} shape="s" />
            <div>
              <small>Ждём релиз</small>
              <h2>{g.name}</h2>
              <span>{dt(g.date)} · Steam</span>
            </div>
            <ArrowUpRight />
          </Link>
        )}
      </aside>
    </div>
  );
}
function Select({
  label,
  items,
  v,
  set,
}: {
  label: string;
  items: string[];
  v: string;
  set: (v: string) => void;
}) {
  return (
    <select aria-label={label} value={v} onChange={(e) => set(e.target.value)}>
      {items.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
function Tabs({
  items,
  v,
  set,
}: {
  items: string[];
  v: string;
  set: (s: string) => void;
}) {
  return (
    <div className="tabs">
      {items.map((x) => (
        <button aria-pressed={x === v} onClick={() => set(x)} key={x}>
          {x}
        </button>
      ))}
    </div>
  );
}
function Feed({ cat = "" }: { cat?: string }) {
  const { ps, gs } = data(),
    [c, C] = state(cat || "Все"),
    [platform, F] = state("Все платформы"),
    [limit, L] = state(6);
  const list = ps.filter(
    (p) =>
      (c === "Все" || p.cat === c) &&
      (platform === "Все платформы" ||
        gs.find((g) => g.id === p.game)?.platforms.includes(platform)),
  );
  return (
    <>
      <div className="between filters">
        {!cat && <Tabs items={["Все", ...categories]} v={c} set={C} />}
        <Select
          label="Платформа"
          items={["Все платформы", ...platforms]}
          v={platform}
          set={F}
        />
      </div>
      <Cards list={list.slice(0, limit)} />
      {list.length > limit && (
        <button className="chip more" onClick={() => L(limit + 6)}>
          Показать ещё <Plus />
        </button>
      )}
    </>
  );
}

function Actions({ g }: { g: Game }) {
  const s = use();
  return (
    <div className="tabs">
      {(["library", "wish", "finished"] as const).map((k, i) => (
        <button
          key={k}
          aria-pressed={s[k].includes(g.id)}
          onClick={() => save({ [k]: toggle(s[k], g.id) })}
        >
          {s[k].includes(g.id) ? <Check /> : <Plus />}
          {["Избранное", "Хочу", "Пройдено"][i]}
        </button>
      ))}
    </div>
  );
}
function Games({ list, compact = false }: { list: Game[]; compact?: boolean }) {
  return !list.length ? (
    <p className="empty">Игры не найдены</p>
  ) : (
    <div className={compact ? "stack" : "grid3"}>
      {list.map((g) => (
        <div className={"gc " + (compact ? "flat" : "")} key={g.id}>
          <Link href={game(g)}>
            <Picture i={g.img} shape={compact ? "s" : ""} />
            <div>
              <h3>{g.name}</h3>
              <small>
                {g.genre} · {dt(g.date)} · Steam
              </small>
            </div>
          </Link>
          <Actions g={g} />
        </div>
      ))}
    </div>
  );
}
function Filters({ discover = false }: { discover?: boolean }) {
  const { gs } = data(),
    [q, Q] = state(""),
    [v, V] = state<string[]>([]),
    [sort, S] = state("Новые"),
    [view, W] = state("Сетка");
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("platform");
    if (p && platforms.includes(p)) V(["", p]);
  }, []);
  const options = discover
    ? [
        ["Жанр", ...genres],
        ["Платформа", ...platforms],
        ["Длина сессии", "Короткая", "Средняя", "Долгая"],
        ["Режим", "Соло", "Вместе"],
        ["Атмосфера", ...new Set(gs.map((g) => g.mood))],
        ["Сложность", "Низкая", "Средняя", "Высокая"],
      ]
    : [
        ["Жанр", ...genres],
        ["Платформа", ...platforms],
        [
          "Год",
          ...Array.from(new Set(gs.map((g) => g.date.slice(0, 4))))
            .sort()
            .reverse(),
        ],
        ["Статус", "Вышла", "Ожидается"],
      ];
  const ranked = gs
    .filter((g) => g.name.toLowerCase().includes(q.toLowerCase()))
    .map((g) => {
      const tags = [
        g.genre,
        ...g.platforms,
        ...(discover
          ? [
              options[2][g.length],
              ...(g.cat.includes(2) ? ["Соло"] : []),
              ...(g.cat.some((x) => [1, 9, 36, 37, 38, 39].includes(x))
                ? ["Вместе"]
                : []),
              g.mood,
              options[5][g.diff],
            ]
          : [g.date.slice(0, 4), g.soon ? "Ожидается" : "Вышла"]),
      ];
      return { g, hits: v.filter((x) => x && tags.includes(x)) };
    })
    .filter(({ g, hits }) =>
      discover
        ? !g.soon &&
          (!v[1] || g.platforms.includes(v[1])) &&
          (!v[0] || v[0] === g.genre)
        : hits.length === v.filter(Boolean).length,
    )
    .sort((a, b) =>
      discover
        ? b.hits.length - a.hits.length
        : sort === "Новые"
          ? b.g.date.localeCompare(a.g.date)
          : a.g.name.localeCompare(b.g.name),
    );
  return (
    <>
      {discover ? (
        <p>
          Жанр и платформа обязательны, если выбраны. Остальные совпадения
          добавляют по баллу. Темп, настроение и сложность — редакционная
          оценка.
        </p>
      ) : (
        <div className="between">
          <input
            type="search"
            aria-label="Поиск игры"
            placeholder="Поиск игры…"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          <Link className="chip" href="/discover/">
            Подобрать игру <SlidersHorizontal />
          </Link>
        </div>
      )}
      <div className="tabs">
        {options.map((arr, i) => (
          <Select
            key={i}
            label={arr[0]}
            items={arr}
            v={v[i] || arr[0]}
            set={(x) => {
              const a = [...v];
              a[i] = x === arr[0] ? "" : x;
              V(a);
            }}
          />
        ))}
        {!discover && (
          <>
            <Select
              items={["Новые", "Название"]}
              label="Сортировка"
              v={sort}
              set={S}
            />
            <Tabs items={["Сетка", "Список"]} v={view} set={W} />
          </>
        )}
        <button
          onClick={() => {
            V([]);
            Q("");
          }}
        >
          Сбросить
        </button>
      </div>
      {discover && ranked.length ? (
        <div className="stack">
          {ranked.slice(0, 5).map((x) => (
            <div key={x.g.id}>
              <p>
                {x.hits.length
                  ? "Совпадения · " + x.hits.join(" / ")
                  : "Выберите предпочтения для точного подбора"}
              </p>
              <Games compact list={[x.g]} />
            </div>
          ))}
        </div>
      ) : (
        <Games compact={view === "Список"} list={ranked.map((x) => x.g)} />
      )}
    </>
  );
}
function Calendar() {
  const { s, gs } = data(),
    [mode, M] = state("Ближайшие"),
    [f, F] = state("Все"),
    [date, D] = state("2027-02-12"),
    [only, O] = state(false);
  const day = parseISO(date),
    week = mode === "Неделя",
    month = mode === "Месяц",
    start = week ? startOfWeek(day, { weekStartsOn: 1 }) : startOfMonth(day);
  const list = gs
    .filter(
      (g) =>
        g.url &&
        (f === "Все" || g.platforms.includes(f)) &&
        (!only || s.wish.includes(g.id)) &&
        (mode !== "Ближайшие" || g.soon),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  function exp() {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//RESPAWN//RU",
      ...gs
        .filter((g) => s.wish.includes(g.id) && g.url)
        .flatMap((g) => [
          "BEGIN:VEVENT",
          "UID:" + g.id + "@respawn.local",
          "DTSTAMP:" +
            new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) +
            "Z",
          "DTSTART;VALUE=DATE:" + g.date.replaceAll("-", ""),
          "DTEND;VALUE=DATE:" +
            iso(addDays(parseISO(g.date), 1)).replaceAll("-", ""),
          "SUMMARY:Steam — " +
            g.name.replaceAll(",", "\\,").replaceAll(";", "\\;"),
          "URL:" + g.url,
          "END:VEVENT",
        ]),
      "END:VCALENDAR",
      "",
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([lines.join("\r\n")], { type: "text/calendar" }),
    );
    a.download = "Respawn.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  const cell = (g: Game) => (
    <div className="calrow" key={g.id}>
      <Link href={game(g)}>{g.name}</Link>
      <button
        aria-label={"Жду " + g.name}
        aria-pressed={s.wish.includes(g.id)}
        onClick={() => save({ wish: toggle(s.wish, g.id) })}
      >
        {s.wish.includes(g.id) ? <Check /> : <Plus />}
      </button>
    </div>
  );
  return (
    <>
      <p>
        Даты Steam на 12 декабря 2026 года. Будущие даты могут меняться. Фильтр
        обозначает доступность игры на платформе, не дату порта.
      </p>
      <Tabs
        items={["Ближайшие", "Месяц", "Неделя", "Список"]}
        v={mode}
        set={M}
      />
      <Tabs items={["Все", ...platforms]} v={f} set={F} />
      <div className="tabs">
        <button aria-pressed={only} onClick={() => O(!only)}>
          Только ожидаемые
        </button>
        <button
          disabled={!gs.some((g) => g.url && s.wish.includes(g.id))}
          onClick={exp}
        >
          <Download />
          Все выбранные в ICS
        </button>
      </div>
      {week || month ? (
        <>
          <div className="tabs">
            <button
              aria-label="Раньше"
              onClick={() =>
                D(iso(week ? addDays(day, -7) : addMonths(day, -1)))
              }
            >
              <ChevronLeft />
            </button>
            <input
              type="date"
              aria-label="Дата"
              value={date}
              onChange={(e) => D(e.target.value || date)}
            />
            <button
              aria-label="Позже"
              onClick={() => D(iso(week ? addDays(day, 7) : addMonths(day, 1)))}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="cal">
            {Array.from(
              { length: week ? 7 : endOfMonth(day).getDate() },
              (_, j) => {
                const d = addDays(start, j);
                return (
                  <div
                    key={j}
                    className="day"
                    style={{
                      gridColumnStart: j === 0 ? d.getDay() || 7 : undefined,
                    }}
                  >
                    <small>{format(d, "EEE d MMM", { locale: ru })}</small>
                    {list.filter((g) => g.date === iso(d)).map(cell)}
                  </div>
                );
              },
            )}
          </div>
        </>
      ) : list.length ? (
        list.map((g) => (
          <div className="line" key={g.id}>
            <span>{dt(g.date)}</span>
            {cell(g)}
          </div>
        ))
      ) : (
        <p>Нет релизов по фильтру</p>
      )}
    </>
  );
}
function Detail({ g }: { g: Game }) {
  const { ps, gs } = data(),
    [img, I] = state(g.img);
  const alike = gs.filter(
    (x) => x.id !== g.id && (x.genre === g.genre || x.mood === g.mood),
  );
  const gallery = [
    ...new Set([
      g.img,
      ...alike.map((x) => x.img),
      ...[g.img === 3 ? 34 : 35, 36],
    ]),
  ].slice(0, 3);
  return (
    <>
      <Link href="/games/">← База игр</Link>
      <h1>{g.name}</h1>
      <Actions g={g} />
      <div className="split">
        <div>
          <Picture i={img} shape="w" />
          <div className="thumbs">
            {gallery.map((n) => (
              <button key={n} aria-label={"Концепт " + n} onClick={() => I(n)}>
                <Picture i={n} />
              </button>
            ))}
          </div>
          <small>Тематическая подборка · концепт-арт ИИ</small>
        </div>
        <div className="box stack">
          <p>{g.desc}</p>
          {[
            ["Разработчик", g.dev],
            ["Издатель", g.pub],
            [g.soon ? "План Steam" : "Дата Steam", dt(g.date)],
            ["Жанр", g.genre],
            ["Платформы", g.platforms.join(", ")],
          ].map(([n, x]) => (
            <div className="between" key={n}>
              <small>{n}</small>
              {x}
            </div>
          ))}
          {g.url && (
            <a href={g.url} className="btn">
              Страница Steam и видео <ArrowUpRight />
            </a>
          )}
        </div>
      </div>
      <details>
        <summary>Системные требования · PC</summary>
        <p>{g.min || "Сверьтесь с издателем"}</p>
        <p>{g.rec}</p>
      </details>
      <h2>По теме</h2>
      <Cards
        list={ps
          .filter((p) => p.game === g.id || alike.some((x) => x.id === p.game))
          .slice(0, 3)}
      />
      <h2>Похожие игры</h2>
      <Games list={alike.slice(0, 3)} />
    </>
  );
}
function Reading({ p, preview = false }: { p: Post; preview?: boolean }) {
  const { s, ps, gs } = data(),
    ref = useRef<HTMLDivElement>(null),
    [progress, P] = state(0),
    g = gs.find((x) => x.id === p.game),
    blocks = p.body
      .split("\n")
      .filter(Boolean)
      .map((x, i) =>
        x.includes("@") ? x.split("@") : ["Часть " + (i + 1), x],
      );
  useEffect(() => {
    if (preview || !s.ready) return;
    const now = use.getState();
    save({
      seen: [...new Set([...now.seen, p.id])],
      history: [p.id, ...now.history.filter((x) => x !== p.id)].slice(0, 50),
    });
    const move = () => {
      const r = ref.current?.getBoundingClientRect();
      if (r)
        P(
          Math.max(
            0,
            Math.min(
              100,
              ((120 - r.top) / Math.max(1, r.height - innerHeight + 120)) * 100,
            ),
          ),
        );
    };
    move();
    window.addEventListener("scroll", move);
    return () => window.removeEventListener("scroll", move);
  }, [p.id, preview, s.ready]);
  const review = grades(p),
    pros: Record<string, string[]> = {
      "2": ["Свобода маршрута", "Трудно восстановить цепочку заданий"],
      "9": ["Осмысленный рост базы", "Повторные рейсы"],
      "11": ["Диалоги после забегов", "Повтор комнат"],
    };
  return (
    <div ref={ref} className={s.focus ? "reading focus" : "reading"}>
      {!preview && <i className="progress" style={{ width: progress + "%" }} />}
      <small>
        <Link href="/">Главная</Link> / {p.cat} / Редакционный концепт
      </small>
      <h1>{p.title}</h1>
      <p>{p.lead}</p>
      <div className="between wrapLine">
        <small>
          {p.author} · {dt(p.date)} · {time(p)}
        </small>
        <div className="tabs">
          <button onClick={() => save({ font: Math.max(16, s.font - 2) })}>
            А−
          </button>
          <button onClick={() => save({ font: Math.min(29, s.font + 2) })}>
            А+
          </button>
          <button
            aria-pressed={s.focus}
            onClick={() => save({ focus: !s.focus })}
          >
            Фокус
          </button>
          {!preview && <Saved id={p.id} />}
        </div>
      </div>
      <Picture i={p.img} shape="w" />
      <small>Концептуальная ИИ-иллюстрация · {p.tags}</small>
      <div className="prose" style={{ fontSize: s.font }}>
        <div className="box">
          <b>В материале</b>
          {blocks.map(([h], i) => (
            <a key={i} className="line" href={"#part" + i}>
              {i + 1}　{h}
            </a>
          ))}
        </div>
        {blocks.map(([h, t], i) => (
          <div key={i} id={"part" + i}>
            <h2>{h}</h2>
            <p>{t}</p>
            {i === 0 && (
              <blockquote>
                «{blocks[1]?.[1]?.split(".")[0] || p.lead}»
                <small>Из материала · {p.author}</small>
              </blockquote>
            )}
          </div>
        ))}
        {g && (
          <>
            <Link className="line" href={game(g)}>
              Об игре · {g.name}
              <ArrowUpRight />
            </Link>
            <table>
              <tbody>
                {[
                  ["Платформы", g.platforms.join(" / ")],
                  ["Жанр", g.genre],
                  ["Steam", dt(g.date)],
                ].map(([n, x]) => (
                  <tr key={n}>
                    <th>{n}</th>
                    <td>{x}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {g.url && (
              <a className="line" href={g.url}>
                Источник данных · Steam ↗
              </a>
            )}
          </>
        )}
        {!!review.length && (
          <div className="box">
            <small>Демо · субъективная оценка</small>
            <h2>{score(p)} / 10</h2>
            <ResponsiveContainer height={290} width="100%">
              <RadarChart
                outerRadius="56%"
                data={review.map((x, j) => ({
                  x,
                  k:
                    ["Геймплей", "Графика", "Сюжет", "Звук", "FPS", "Повторы"][
                      j
                    ] +
                    " " +
                    x,
                }))}
              >
                <PolarGrid />
                <PolarAngleAxis
                  dataKey="k"
                  tick={{ fill: "var(--text)", fontSize: 10 }}
                />
                <Radar
                  dataKey="x"
                  stroke="#ff5722"
                  fill="#ff5722"
                  fillOpacity={0.5}
                />
              </RadarChart>
            </ResponsiveContainer>
            <p>
              {[
                "Геймплей",
                "Графика",
                "Сюжет",
                "Звук",
                "Производительность",
                "Реиграбельность",
              ].map((label, i) => (
                <span className="between" key={label}>
                  {label}
                  <b>{review[i]} / 10</b>
                </span>
              ))}
            </p>
            <p>
              + {pros[p.id][0]}
              <br />− {pros[p.id][1]}
            </p>
            <b>Вердикт</b>
            <p>{p.lead}</p>
          </div>
        )}
      </div>
      {!s.focus && (
        <>
          <div className="gallery">
            {[p.img, g?.img === p.img ? 35 : g?.img || 3].map((x, j) => (
              <Picture i={x} key={j} />
            ))}
          </div>
          <h2>Читайте также</h2>
          <Cards list={ps.filter((x) => x.id !== p.id).slice(0, 3)} />
        </>
      )}
    </div>
  );
}

const films = ["Петля прогресса", "Ритм гонки", "Карта маршрута"];
function Film({ i }: { i: number }) {
  const vid = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = vid.current!;
    return () => {
      save({
        progress: {
          ...use.getState().progress,
          [i]: el.ended ? 0 : el.currentTime || use.getState().progress[i] || 0,
        },
      });
    };
  }, [i]);
  return (
    <>
      <h3>{films[i]}</h3>
      <video
        ref={vid}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.currentTime > 0)
            use.setState({
              progress: {
                ...use.getState().progress,
                [i]: el.ended ? 0 : el.currentTime,
              },
            });
        }}
        onLoadedMetadata={(e) =>
          (e.currentTarget.currentTime = use.getState().progress[i] || 0)
        }
        src={"/v" + i + ".webm"}
        controls
        playsInline
        muted
      />
      <small>Авторская моушн-графика без звука · 12 секунд</small>
    </>
  );
}
function Video() {
  return (
    <div className="videos">
      {films.map((n, i) => (
        <button className="sideStory" key={n} onClick={() => popup("v:" + i)}>
          <Picture i={[19, 4, 1][i]} />
          <Play />
          <small>{["Механики", "Гонки", "Миры"][i]} / 00:12</small>
          <h3>{n}</h3>
        </button>
      ))}
    </div>
  );
}
function Sport() {
  const [i, I] = state(0),
    matches = [
      ["Orbit", "Delta", "2 : 1", "10 декабря · 16:00"],
      ["Vista", "Core", "2 : 0", "11 декабря · 18:00"],
      ["Orbit", "Vista", "Финал", "14 декабря · 20:00"],
    ];
  return (
    <>
      <p>
        Демонстрационная сетка турнира Orbit Cup · Dota 2 · декабрь 2026, МСК.
        Команды и результаты вымышлены.
      </p>
      <div className="bracket">
        {matches.map(([a, b, r], j) => (
          <button
            key={j}
            className="box"
            aria-pressed={i === j}
            onClick={() => I(j)}
          >
            <small>{j === 2 ? "Финал" : "Полуфинал " + (j + 1)}</small>
            <h3>
              {a} — {b}
            </h3>
            {r}
          </button>
        ))}
      </div>
      <div className="box">{matches[i].join(" · ")}</div>
      <Feed cat="Киберспорт" />
    </>
  );
}
function Gear() {
  const [ids, I] = state<number[]>([0, 1]),
    names = [
      "Видеокарта",
      "Процессор",
      "Монитор",
      "Клавиатура",
      "Мышь",
      "Консоль",
      "Портативная консоль",
    ];
  return (
    <>
      <p>Вымышленные модели и характеристики. Выберите до трёх устройств.</p>
      <div className="grid3">
        {names.map((n, i) => (
          <button
            key={n}
            disabled={ids.length >= 3 && !ids.includes(i)}
            aria-pressed={ids.includes(i)}
            className="box"
            onClick={() =>
              I(ids.includes(i) ? ids.filter((x) => x !== i) : [...ids, i])
            }
          >
            <Picture i={[18, 13, 15, 11, 14, 17, 16][i]} />
            <h3>
              {n} R{i + 1} {ids.includes(i) ? "✓" : "+"}
            </h3>
          </button>
        ))}
      </div>
      {!!ids.length && (
        <table>
          <thead>
            <tr>
              <th>Модель</th>
              {ids.map((i) => (
                <th key={i}>R{i + 1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ["Цена, ₽", 45000, 22000, 28000, 8000, 4000, 49000, 38000],
              ["Питание, Вт", 230, 85, 40, 4, 1, 190, 20],
              ["Гарантия, мес.", 36, 36, 24, 12, 12, 24, 12],
            ].map((r) => (
              <tr key={r[0]}>
                <th>{r[0]}</th>
                {ids.map((i) => (
                  <td key={i}>{r[i + 1]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Feed cat="Железо" />
    </>
  );
}
function Story() {
  const ref = useRef<HTMLDivElement>(null),
    [index, I] = state(0);
  const eras = [
    [
      "1980-е",
      "Мир в одном экране",
      "Аркадный автомат оставляет мало места для объяснений. Маршрут, цель и опасность нужно считать за секунду.",
      36,
    ],
    [
      "1990-е",
      "За поворотом",
      "Перспектива меняет устройство уровня. Дверь становится обещанием, а шум за стеной помогает представить невидимую комнату.",
      23,
    ],
    [
      "2000-е",
      "Город как система",
      "Игрок сам выбирает путь по улицам. Перекрёстки становятся ориентирами, а возвращение в знакомый район рождает личную историю.",
      30,
    ],
    [
      "Сегодня",
      "Пространство выбора",
      "Открытый мир проверяет, насколько интересным может быть путь без указателей. Силуэт на горизонте становится приглашением.",
      6,
    ],
  ] as const;
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: ref.current,
      start: "top 70%",
      end: "bottom 40%",
      onUpdate: (x) => I(Math.min(3, Math.floor(x.progress * 4))),
    });
    return () => trigger.kill();
  }, []);
  const [year, t, d, img] = eras[index];
  return (
    <div ref={ref} className="story">
      <Picture key={index} i={img} shape="w" />
      <div>
        <small>Эволюция игровых миров</small>
        <h2>
          {year} / {t}
        </h2>
        <p>{d}</p>
        <svg viewBox="0 0 400 4">
          <path
            d="M0 2H400"
            stroke="#ff5722"
            strokeWidth="4"
            strokeDasharray="400"
            style={{ strokeDashoffset: 300 - index * 100 }}
          />
        </svg>
        <Tabs
          items={eras.map((x) => x[0])}
          v={year}
          set={(x) => I(eras.findIndex((e) => e[0] === x))}
        />
      </div>
    </div>
  );
}
function NewsForm() {
  const [list, L] = state<string[]>([]),
    [sent, S] = state(false);
  return (
    <form
      className="newsletter"
      onSubmit={(e) => {
        e.preventDefault();
        S(true);
        e.currentTarget.reset();
      }}
    >
      <h2>Не пропускай главное. Перезапускайся вместе с нами.</h2>
      <p>Демо без отправки и хранения адреса. Выберите рубрики.</p>
      <div className="tabs">
        {categories.map((c) => (
          <button
            type="button"
            aria-pressed={list.includes(c)}
            key={c}
            onClick={() => {
              S(false);
              L(toggle(list, c));
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <input
          type="email"
          placeholder="name@example.com"
          aria-label="Электронная почта"
          required
        />
        <button className="btn" disabled={!list.length}>
          Подписаться <ArrowRight />
        </button>
      </div>
      {sent && (
        <p role="status">Адрес прошёл проверку. Рассылка не оформлена.</p>
      )}
    </form>
  );
}
function Home() {
  const { ps, gs } = data();
  const popular = genres
    .map((n) => ({
      n,
      items: ps.filter((x) => gs.find((g) => g.id === x.game)?.genre === n),
    }))
    .filter((x) => x.items.length)
    .sort((a, b) => b.items.length - a.items.length)
    .slice(0, 5);
  return (
    <>
      <Hero />
      <section>
        <div className="between wrapLine">
          <h2>Горячие материалы</h2>
          <Link className="arrow" href="/news/">
            Все новости <ArrowUpRight />
          </Link>
        </div>
        <Feed />
      </section>
      <section>
        <h2>В тренде</h2>
        <p>По числу публикаций в демовыпуске</p>
        {popular.map(({ n, items }) => (
          <details key={n}>
            <summary className="line">
              <Picture i={items[0].img} shape="s" />
              {n}
              <meter value={items.length} max={popular[0].items.length} />{" "}
              {items.length} <ChevronDown />
            </summary>
            {items.map((x) => (
              <Link className="line" key={x.id} href={read(x)}>
                {x.title}
                <ArrowUpRight />
              </Link>
            ))}
          </details>
        ))}
      </section>
      <section>
        <h2>Обзоры</h2>
        <Cards list={ps.filter((x) => x.cat === "Обзоры")} />
      </section>
      <Story />
      <section>
        <div className="between">
          <h2>Медиатека</h2>
          <Link className="arrow" href="/discover/">
            Подобрать игру <ArrowRight />
          </Link>
        </div>
        <Video />
      </section>
      <NewsForm />
    </>
  );
}
function Profile() {
  const { s, ps, gs } = data(),
    [tab, T] = state("Библиотека");
  const items = [
    "Библиотека",
    "Ожидаемые",
    "Пройденные",
    "Закладки",
    "История",
    "Для меня",
    "Настройки",
  ];
  const preference = (p: Post) => {
    const g = gs.find((g) => g.id === p.game);
    return g && [g.genre, ...g.platforms].some((x) => s.prefs.includes(x));
  };
  return (
    <>
      <p>Локальный профиль · без регистрации и синхронизации</p>
      <Tabs items={items} v={tab} set={T} />
      {tab === "Настройки" ? (
        <>
          <h3>Платформы и жанры для ленты</h3>
          <div className="tabs">
            {[...platforms, ...genres].map((x) => (
              <button
                key={x}
                aria-pressed={s.prefs.includes(x)}
                onClick={() => save({ prefs: toggle(s.prefs, x) })}
              >
                {x}
              </button>
            ))}
          </div>
          <button
            className="chip"
            onClick={() => {
              if (confirm("Очистить историю чтения и поиска?"))
                save({ history: [], queries: [] });
            }}
          >
            Очистить историю
          </button>
        </>
      ) : tab === "Для меня" ? (
        <>
          <p>
            {s.prefs.length
              ? "Совпадение по жанру или платформе"
              : "Выберите интересы в настройках. Пока показаны все рубрики."}
          </p>
          <Cards list={s.prefs.length ? ps.filter(preference) : ps} />
        </>
      ) : tab === "История" || tab === "Закладки" ? (
        <Cards
          list={(tab === "История" ? s.history : s.marks).flatMap((id) =>
            ps.filter((x) => x.id === id),
          )}
        />
      ) : (
        <Games
          list={gs.filter((g) =>
            (tab === "Библиотека"
              ? s.library
              : tab === "Ожидаемые"
                ? s.wish
                : s.finished
            ).includes(g.id),
          )}
        />
      )}
    </>
  );
}
function Editor() {
  const { s, gs } = data(),
    [mode, M] = state("Публикации"),
    [draft, D] = state<Post | null>(null),
    [g, G] = state<Game | null>(null),
    [prev, P] = state(false);
  const article = mode === "Публикации";
  const reset = () => {
    D(null);
    G(null);
    P(false);
  };
  const list = article ? all(posts, s.custom) : gs;
  return (
    <>
      <p>
        Локальная демонстрация редакции. Изменения видны только в этом браузере.
        Панель не защищена авторизацией.
      </p>
      <Tabs
        items={["Публикации", "Игры"]}
        v={mode}
        set={(x) => {
          M(x);
          reset();
        }}
      />
      {draft ? (
        <>
          <form
            className="box stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.title.trim() || !draft.body.trim())
                return popup("Заполните текст");
              save({ custom: all(s.custom, [draft]) });
              reset();
            }}
          >
            <label>
              Заголовок
              <input
                required
                maxLength={150}
                value={draft.title}
                onChange={(e) => D({ ...draft, title: e.target.value })}
              />
            </label>
            <label>
              Подзаголовок
              <input
                required
                value={draft.lead}
                onChange={(e) => D({ ...draft, lead: e.target.value })}
              />
            </label>
            <label>
              Текст · одна глава на строку, заголовок и текст разделяются @
              <textarea
                required
                rows={7}
                value={draft.body}
                onChange={(e) => D({ ...draft, body: e.target.value })}
              />
            </label>
            <label>
              Теги
              <input
                value={draft.tags}
                onChange={(e) => D({ ...draft, tags: e.target.value })}
              />
            </label>
            <div className="tabs">
              <Select
                label="Рубрика"
                items={categories}
                v={draft.cat}
                set={(x) => D({ ...draft, cat: x })}
              />
              <Select
                label="Игра"
                items={gs.map((x) => x.name)}
                v={gs.find((x) => x.id === draft.game)?.name || ""}
                set={(x) => {
                  const a = gs.find((g) => g.name === x)!;
                  D({ ...draft, game: a.id, img: a.img });
                }}
              />
              <Select
                label="Статус"
                items={["Черновик", "Опубликовано"]}
                v={draft.draft ? "Черновик" : "Опубликовано"}
                set={(x) => D({ ...draft, draft: x === "Черновик" })}
              />
            </div>
            <div className="tabs">
              <button className="btn">Сохранить</button>
              <button type="button" onClick={() => P(!prev)}>
                Предпросмотр
              </button>
              <button type="button" onClick={reset}>
                Отмена
              </button>
            </div>
          </form>
          {prev && <Reading p={draft} preview />}
        </>
      ) : g ? (
        <form
          className="box stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (!g.name.trim()) return;
            save({ catalog: all(s.catalog, [g]) });
            reset();
          }}
        >
          {(["name", "dev", "pub", "desc", "date"] as const).map((k, i) => (
            <label key={k}>
              {["Название", "Студия", "Издатель", "Описание", "Дата"][i]}
              <input
                required
                readOnly={!!g.url && k !== "desc"}
                type={k === "date" ? "date" : "text"}
                value={g[k]}
                onChange={(e) => G({ ...g, [k]: e.target.value })}
              />
            </label>
          ))}
          <Select
            label="Жанр"
            items={genres}
            v={g.genre}
            set={(x) => G({ ...g, genre: x })}
          />
          <label>
            Иллюстрация 0–36
            <input
              type="number"
              min={0}
              max={36}
              value={g.img}
              onChange={(e) => G({ ...g, img: +e.target.value })}
            />
          </label>
          <div className="tabs">
            <button className="btn">Сохранить</button>
            <button type="button" onClick={reset}>
              Отмена
            </button>
          </div>
        </form>
      ) : (
        <>
          <button
            className="btn"
            onClick={() => {
              const id = "u" + Date.now(),
                date = iso(new Date());
              if (article)
                D({
                  ...posts[0],
                  id,
                  date,
                  title: "",
                  lead: "",
                  body: "",
                  draft: true,
                  author: "Редакция",
                });
              else
                G({
                  ...games[0],
                  id,
                  date,
                  url: "",
                  name: "",
                  desc: "",
                  dev: "",
                  pub: "",
                  min: "",
                  rec: "",
                  img: 35,
                });
            }}
          >
            <Plus />
            Создать
          </button>
          {list.map((x) => (
            <div key={x.id} className="line">
              <button onClick={() => ("name" in x ? G(x) : D(x))}>
                {"name" in x
                  ? x.name
                  : x.title + " · " + (x.draft ? "Черновик" : "Опубликовано")}
              </button>
              {(article ? s.custom : s.catalog).some((a) => a.id === x.id) && (
                <button
                  onClick={() => {
                    if (confirm("Удалить локальную версию?"))
                      save(
                        article
                          ? { custom: s.custom.filter((y) => y.id !== x.id) }
                          : { catalog: s.catalog.filter((y) => y.id !== x.id) },
                      );
                  }}
                >
                  {x.id.startsWith("u") ? "Удалить" : "Сбросить"}
                </button>
              )}
            </div>
          ))}
        </>
      )}
    </>
  );
}
export function Screen({ path }: { path: string }) {
  const { ps, gs, s } = data(),
    [param, Q] = state("");
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    Q(q.get("read") || q.get("id") || "");
  }, [path]);
  const p = ps.find(
      (x) => "read/" + x.id === path || (path === "editor" && x.id === param),
    ),
    g = gs.find(
      (x) => "game/" + x.id === path || (path === "games" && x.id === param),
    );
  const title = sections[path];
  return (
    <main className={path ? "sub stack" : ""}>
      {title && !p && !g && <h1>{title}</h1>}
      {p ? (
        <Reading p={p} />
      ) : g ? (
        <Detail g={g} />
      ) : !path ? (
        <Home />
      ) : path === "games" ? (
        <Filters />
      ) : path === "discover" ? (
        <Filters discover />
      ) : path === "calendar" ? (
        <Calendar />
      ) : path === "video" ? (
        <Video />
      ) : path === "esports" ? (
        <Sport />
      ) : path === "gear" ? (
        <Gear />
      ) : path === "profile" ? (
        <Profile />
      ) : path === "saved" ? (
        <Cards list={ps.filter((p) => s.marks.includes(p.id))} />
      ) : path === "editor" ? (
        <Editor />
      ) : path === "about" ? (
        <>
          <p>
            RESPAWN — Beyond the Game. Независимая демонстрация игрового СМИ. Не
            связана с Respawn Entertainment. Дата выпуска 12 декабря 2026 года.
            Названия авторов — псевдонимы деморедакции.
          </p>
          <h2 id="contacts">Контакты</h2>
          <p>
            Работа студии AI-Business. Для обратной связи используйте диалог, в
            котором получили ссылку на проект. Приёма обращений через сайт нет.
          </p>
          <h2 id="legal">Источники и права</h2>
          <p>
            Дата и требования PC приведены по карточкам Steam. Список других
            платформ выборочный. Все изображения — ИИ-концепты, а не кадры игр.
            Марки принадлежат правообладателям. Данные профиля и редактора
            сохраняются в браузере.
          </p>
          <PlatformLinks />
        </>
      ) : title ? (
        <Feed cat={title} />
      ) : (
        <p>Материал снят с публикации.</p>
      )}
    </main>
  );
}
