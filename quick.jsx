import React, { useState, useEffect, useRef } from "react";
import {
  LogOut,
  UserRound,
  Settings,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  ShieldCheck,
  UserPlus,
  LogIn,
  Search,
  History,
  X,
  ArrowUpRight,
} from "lucide-react";
import { Avatar, ProfileLine } from "./details.jsx";
import { useHeaderMenu } from "./community.jsx";
import { skills } from "./content.js";

export function AccountMenu({ user, d, go, open, signOut }) {
  const { expanded, set, trigger, root, navigate } = useHeaderMenu();
  function act(fn) {
    set(false);
    trigger.current?.focus({ preventScroll: true });
    fn();
  }
  const rows = [
    [UserRound, "Profile", () => go("Profile")],
    [Settings, "Settings", () => go("Settings")],
    [GraduationCap, "Exam resources", () => go("Exam resources")],
    ...(user.admin ? [[ShieldCheck, "Admin panel", () => go("Editor")]] : []),
    ...(user.email
      ? [[LogOut, "Sign out", signOut]]
      : [
          [UserPlus, "Create account", () => open("Create account")],
          [LogIn, "Sign in", () => open("Sign in")],
        ]),
  ];
  return (
    <div ref={root} onKeyDown={navigate} className="accountAnchor">
      <button
        className="profile"
        ref={trigger}
        aria-expanded={expanded}
        aria-label="My account"
        aria-controls={expanded ? "accountMenu" : undefined}
        onClick={() => set(!expanded)}
      >
        <Avatar d={d} />
        <span className="accountName">{d.name}</span>
        <ChevronDown />
      </button>
      {expanded && (
        <div
          id="accountMenu"
          className="accountMenu topOptions"
          role="group"
          aria-label="Account options"
        >
          <ProfileLine
            d={d}
            detail={
              user.email || (d.sample ? "Sample profile" : "Guest learner")
            }
            open={() => act(() => open("Profile photo"))}
          />
          {rows.map(([Icon, name, action]) => (
            <button
              key={name}
              className={name === "Sign in" ? "menuSignIn" : ""}
              onClick={() => act(action)}
            >
              <Icon />
              {name}
              <ChevronRight className="menuArrow" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
const normalize = (text) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
function entry([name, Icon, path]) {
  const [section, n] = path?.split("/") || [];
  const category =
    section === "Lesson"
      ? skills[n] + " lesson"
      : section === "Skill"
        ? "Skill"
        : section || "Tool";
  return {
    name,
    Icon,
    path: path || name,
    category,
    label: normalize(name),
    keywords: normalize(name + " " + category),
  };
}
function rank(item, q) {
  if (item.label === q) return 0;
  if (item.label.startsWith(q)) return 1;
  if (item.label.includes(" " + q)) return 2;
  if (item.label.includes(q)) return 3;
  return q.split(" ").every((word) => item.keywords.includes(word)) ? 4 : 5;
}
const picks = ["Practice", "Mock tests", "Vocabulary", "Band calculator"];
export function QuickSearch({ items, go, user, d }) {
  const [show, setShow] = useState(false),
    [term, type] = useState(""),
    [active, select] = useState(-1);
  const root = useRef(),
    trigger = useRef(),
    field = useRef(),
    panel = useRef();
  const key =
    "bandpilot.recent.v1." + (user.email || (d.sample ? "demo" : "guest"));
  const [history, remember] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return Array.isArray(saved)
        ? saved
            .filter(
              (x) => typeof x?.path === "string" && typeof x.term === "string",
            )
            .slice(0, 4)
        : [];
    } catch {
      return [];
    }
  });
  function update(next) {
    remember(next);
    try {
      if (next.length) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
    } catch {}
  }
  function close(restore = false) {
    setShow(false);
    type("");
    select(-1);
    if (restore) trigger.current?.focus({ preventScroll: true });
  }
  function open() {
    setShow(true);
    field.current?.focus();
  }
  useEffect(() => {
    function shortcut(e) {
      if (
        !(e.ctrlKey || e.metaKey) ||
        e.key.toLowerCase() !== "k" ||
        document.querySelector("dialog[open],.walkthrough") ||
        root.current?.closest("[inert]") ||
        !trigger.current?.offsetWidth
      )
        return;
      e.preventDefault();
      open();
      field.current?.select();
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (!show) return;
    function outside(e) {
      if (!root.current?.contains(e.target)) close();
    }
    function resize() {
      if (panel.current)
        panel.current.style.setProperty(
          "--visible",
          (window.visualViewport?.height || innerHeight) + "px",
        );
    }
    resize();
    window.visualViewport?.addEventListener("resize", resize);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.visualViewport?.removeEventListener("resize", resize);
    };
  }, [show]);
  useEffect(() => {
    if (active >= 0)
      document
        .getElementById("hit-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active]);
  const index = show ? items.map(entry) : [];
  const q = normalize(term);
  const recent = history
    .map((h) => {
      const match = index.find((i) => i.path === h.path);
      return match && { ...match, previous: h.term };
    })
    .filter(Boolean);
  const defaults = picks
    .filter((p) => !recent.some((x) => x.path === p))
    .map((p) => index.find((x) => x.path === p))
    .filter(Boolean)
    .slice(0, recent.length ? 2 : 4);
  const rows = term.trim()
    ? q
      ? index
          .map((i) => ({ ...i, rank: rank(i, q) }))
          .filter((i) => i.rank < 5)
          .sort((a, b) => a.rank - b.rank)
          .slice(0, 9)
      : []
    : [...recent, ...defaults];
  function choose(i) {
    const item = rows[i];
    if (!item) return;
    update(
      [
        { path: item.path, term: term.trim() || item.previous || item.name },
        ...history.filter((h) => h.path !== item.path),
      ].slice(0, 4),
    );
    close();
    go(item.path);
  }
  function keys(e) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
      return;
    }
    if (e.target !== field.current || !rows.length) return;
    if (e.key === "Enter") {
      e.preventDefault();
      choose(Math.max(active, 0));
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      select(
        e.key === "ArrowDown"
          ? (active + 1) % rows.length
          : active <= 0
            ? rows.length - 1
            : active - 1,
      );
    }
  }
  return (
    <div className="findAnchor" ref={root} onKeyDown={keys}>
      <button
        className="search"
        ref={trigger}
        tabIndex={show ? -1 : 0}
        aria-expanded={show}
        aria-label="Search lessons and tools"
        aria-keyshortcuts="Control+k Meta+k"
        onClick={open}
      >
        <Search />
        <span className="searchName">
          Search<span className="searchHint"> lessons and tools</span>
        </span>
        <kbd aria-hidden="true">
          {/Mac/.test(navigator.platform) ? "⌘" : "Ctrl"} K
        </kbd>
      </button>
      {show && (
        <>
          <div className="findInput">
            <Search />
            <input
              autoFocus
              ref={field}
              type="search"
              role="combobox"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-label="Search lessons and tools"
              aria-controls="searchResults"
              aria-activedescendant={active >= 0 ? "hit-" + active : undefined}
              placeholder="Search lessons and tools"
              autoComplete="off"
              maxLength={80}
              value={term}
              onChange={(e) => {
                type(e.target.value);
                select(-1);
                panel.current.scrollTop = 0;
              }}
            />
            <button
              aria-label={term ? "Clear search" : "Close search"}
              onClick={() => {
                if (!term) return close(true);
                type("");
                select(-1);
                field.current.focus();
              }}
            >
              <X />
            </button>
          </div>
          <section ref={panel} className="findPanel" aria-label="Quick search">
            <div className="findTitle">
              {term.trim()
                ? "Suggestions"
                : recent.length
                  ? "Recent searches"
                  : "Suggested"}
              {!term.trim() && recent.length > 0 && (
                <button
                  onClick={() => {
                    update([]);
                    select(-1);
                    field.current.focus();
                  }}
                >
                  Clear all
                </button>
              )}
            </div>
            <div role="listbox" aria-label="Search results" id="searchResults">
              {rows.map(({ name, Icon, path, category, previous }, i) => (
                <React.Fragment key={path}>
                  {!term.trim() && recent.length > 0 && i === recent.length && (
                    <div role="presentation" className="findTitle">
                      Suggested
                    </div>
                  )}
                  <div
                    id={"hit-" + i}
                    role="option"
                    aria-selected={active === i}
                    className="findRow"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(i)}
                  >
                    {previous ? <History /> : <Icon />}
                    <div>
                      <strong>{previous || name}</strong>
                      <small>
                        {previous && previous !== name ? name + " · " : ""}
                        {category}
                      </small>
                    </div>
                    <ArrowUpRight />
                  </div>
                </React.Fragment>
              ))}
            </div>
            {!rows.length && (
              <p role="status">
                No matches. Try “listening”, “grammar” or “mock tests”.
              </p>
            )}
            {/^[a-z][a-z -]{1,60}$/i.test(term.trim()) && (
              <button
                className="dictionaryJump"
                onClick={() => {
                  const target = term.trim();
                  close();
                  go("Vocabulary/dictionary/" + target);
                }}
              >
                Look up “{term.trim()}” in the dictionary <ArrowUpRight />
              </button>
            )}
          </section>
        </>
      )}
    </div>
  );
}
