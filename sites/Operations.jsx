import React, { useState, useEffect } from "react";
import {
  Users,
  BookOpen,
  Mail,
  Activity,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import "./operations.css";
export function Operations({ api, ai = false }) {
  const [data, set] = useState(null),
    [message, note] = useState(""),
    [busy, wait] = useState(false);
  async function load(body, page = 0) {
    wait(true);
    note("");
    try {
      const result = await api("admin?page=" + page, body);
      set(result);
      if (body)
        note(
          ai
            ? "Settings saved. Reload BandPilot to refresh AI availability."
            : "Access updated.",
        );
    } catch (e) {
      note(e.message);
    } finally {
      wait(false);
    }
  }
  async function testGroq() {
    wait(true);
    note("Testing the saved key with a short grammar question…");
    try {
      const result = await api("admin", { action: "testGroq" });
      note("Groq responded. " + result.text);
    } catch (e) {
      note(e.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <div className="bpOps">
      {message && (
        <p role="status" className="note">
          {message}
        </p>
      )}
      {!data ? (
        busy ? (
          <p>Loading…</p>
        ) : (
          <button className="secondary" onClick={() => load()}>
            Retry
          </button>
        )
      ) : ai ? (
        <section className="card pad">
          <div className="opRow">
            <h2>Groq AI</h2>
            <strong>
              {data.enabled
                ? "Enabled"
                : data.linked
                  ? "Paused"
                  : "Not connected"}
            </strong>
          </div>
          <p>
            Use Groq for tutoring, writing feedback and speaking transcripts.
            Speaking review only evaluates the transcript. Save with access off
            to test privately first. Test Groq uses one request from your daily
            limit.
          </p>
          <form
            key={String(data.linked) + data.enabled + data.daily}
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget,
                f = new FormData(form);
              const key = f.get("key").trim();
              form.elements.namedItem("key").value = "";
              await load({
                action: "settings",
                enabled: f.has("enabled"),
                daily: Number(f.get("daily")),
                key,
              });
            }}
          >
            <label>
              {data.linked
                ? "Replace Groq key (leave blank to keep it)"
                : "Groq API key"}
              <input
                type="password"
                name="key"
                placeholder="gsk_…"
                autoComplete="off"
                spellCheck="false"
                maxLength={194}
              />
            </label>
            <small>
              <ShieldCheck size={16} /> Keys are verified with Groq and
              encrypted before storage. Your saved key cannot be displayed.
            </small>
            <label>
              Daily requests across the site
              <input
                type="number"
                name="daily"
                min="1"
                max="200"
                defaultValue={data.daily ?? 40}
                required
              />
            </label>
            <small>
              Up to 5 requests per minute and 20 per day per account. Resets at
              midnight UTC. Groq also applies its own limits.
            </small>
            <label className="opCheck">
              <input
                name="enabled"
                type="checkbox"
                defaultChecked={!!data.enabled}
              />{" "}
              Enable Groq for signed-in learners
            </label>
            <div className="wrap">
              <button disabled={busy} className="primary">
                {busy ? "Checking…" : "Save settings"}
              </button>
              {data.linked && (
                <button
                  className="secondary"
                  type="button"
                  disabled={busy}
                  onClick={testGroq}
                >
                  Test Groq
                </button>
              )}
              {data.linked && (
                <button
                  className="secondary"
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    confirm("Remove the saved Groq key and turn AI off?") &&
                    load({
                      action: "settings",
                      clear: true,
                      enabled: false,
                      daily: data.daily,
                    })
                  }
                >
                  Disconnect
                </button>
              )}
            </div>
          </form>
        </section>
      ) : (
        <>
          <div className="opStats">
            {[
              [Users, "Accounts", data.learners],
              [BookOpen, "Published extras", data.published],
              [Mail, "Open messages", data.open],
              [Activity, "AI requests today", data.calls || 0],
            ].map(([Icon, label, n]) => (
              <article className="card pad" key={label}>
                <Icon size={19} />
                <b>{n}</b>
                <span>{label}</span>
              </article>
            ))}
          </div>
          <section className="card pad">
            <div className="opRow">
              <h2>Learner accounts</h2>
              <button
                className="secondary"
                disabled={busy}
                onClick={() => load(undefined, data.page)}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
            {!data.accounts.length && <p>No other accounts on this page.</p>}
            {data.accounts.map((a) => (
              <div className="opRow opAccount" key={a.owner}>
                <div>
                  <strong>{a.email}</strong>
                  <small>
                    Last seen {new Date(a.seen).toLocaleDateString()} · AI{" "}
                    {a.restricted ? "paused" : "allowed"}
                  </small>
                </div>
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() =>
                    load(
                      {
                        action: "access",
                        account: a.owner,
                        pause: !a.restricted,
                      },
                      data.page,
                    )
                  }
                >
                  {a.restricted ? "Allow AI" : "Pause AI"}
                </button>
              </div>
            ))}
            {data.learners > 13 && (
              <div className="opRow">
                <button
                  disabled={busy || !data.page}
                  className="secondary"
                  onClick={() => load(undefined, data.page - 1)}
                >
                  Previous
                </button>
                Page {data.page + 1}
                <button
                  className="secondary"
                  disabled={busy || (data.page + 1) * 12 >= data.learners - 1}
                  onClick={() => load(undefined, data.page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
