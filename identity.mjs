import { randomInt, createHash } from "node:crypto";
import { TOTP } from "otpauth";
export function identity(db, env, run, one) {
  const required = env.VERIFY_EMAIL === "1",
    staff = env.ADMIN_TOTP_SECRET
      ? new TOTP({ secret: env.ADMIN_TOTP_SECRET })
      : null;
  if (required && (!env.RESEND_API_KEY || !env.MAIL_FROM || !env.APP_URL))
    throw Error("Email verification needs Resend, MAIL_FROM and APP_URL");
  if (env.NODE_ENV === "production" && env.ADMIN_EMAIL && !staff)
    throw Error("Set ADMIN_TOTP_SECRET for production staff accounts.");
  db.exec(
    "CREATE TABLE IF NOT EXISTS verified_emails(email TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS verify_codes(email TEXT PRIMARY KEY,digest TEXT,expires INTEGER,tries INTEGER); CREATE TABLE IF NOT EXISTS staff_codes(email TEXT PRIMARY KEY, last_step INTEGER)",
  );
  const digest = (email, code) =>
    createHash("sha256")
      .update(email + "|" + code + "|" + env.RESEND_API_KEY)
      .digest("hex");
  return async function verify(q, r, email) {
    if (
      required &&
      !one("SELECT 1 FROM verified_emails WHERE email=?", email)
    ) {
      const row = one("SELECT * FROM verify_codes WHERE email=?", email),
        now = Date.now();
      if (
        !row ||
        row.expires <= now ||
        (!q.body.emailCode && row.expires <= now + 540000)
      ) {
        const code = String(randomInt(100000, 1000000));
        run("DELETE FROM verify_codes WHERE expires<=?", now);
        run(
          "INSERT OR REPLACE INTO verify_codes VALUES(?,?,?,0)",
          email,
          digest(email, code),
          now + 600000,
        );
        try {
          const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            signal: AbortSignal.timeout(10000),
            headers: {
              Authorization: "Bearer " + env.RESEND_API_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: env.MAIL_FROM,
              to: [email],
              subject: "Verify your BandPilot email",
              text:
                "Your one-time code is " +
                code +
                ". It expires in 10 minutes. Never share it.",
            }),
          });
          if (!response.ok) throw Error();
        } catch {
          run(
            "DELETE FROM verify_codes WHERE email=? AND expires=?",
            email,
            now + 600000,
          );
          r.status(503).json({
            error: "Unable to deliver the code. Try again later.",
          });
          return false;
        }
        r.status(403).json({
          error:
            "Check your inbox and enter your verification code within 10 minutes.",
        });
        return false;
      }
      if (
        !q.body.emailCode ||
        row.tries >= 5 ||
        digest(email, q.body.emailCode) !== row.digest
      ) {
        if (q.body.emailCode)
          run("UPDATE verify_codes SET tries=tries+1 WHERE email=?", email);
        r.status(403).json({
          error:
            row.tries >= 5
              ? "Too many attempts. Wait a minute, clear the code and request a new one."
              : "Enter the six-digit email code. Clear it and retry after a minute to resend.",
        });
        return false;
      }
    }
    if (staff && email === env.ADMIN_EMAIL) {
      const token = String(q.body.otp || "");
      const delta = /^\d{6}$/.test(token)
        ? staff.validate({ token, window: 1 })
        : null;
      const step = Math.floor(Date.now() / 30000) + delta;
      if (
        delta === null ||
        !run(
          "INSERT INTO staff_codes VALUES(?,?) ON CONFLICT(email) DO UPDATE SET last_step=excluded.last_step WHERE last_step<excluded.last_step",
          email,
          step,
        ).changes
      ) {
        r.status(403).json({
          error: "Enter a fresh code from your staff authenticator.",
        });
        return false;
      }
    }
    return true;
  };
}
