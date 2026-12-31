import React, { useState } from "react";
import { Eye, EyeOff, Check } from "lucide-react";
import { passwordError } from "./password-policy.mjs";
import "./password-fields.css";

export default function PasswordFields({ reset = false }) {
  const [shown, reveal] = useState(false);
  const [value, set] = useState("");
  const [again, confirm] = useState("");
  const issue = passwordError(value, value);
  const mismatch = again && value !== again;
  const Icon = shown ? EyeOff : Eye;
  function update(event) {
    const { password, confirmPassword } = event.currentTarget.form.elements;
    const reason = passwordError(password.value, password.value);
    password.setCustomValidity(reason);
    confirmPassword.setCustomValidity(
      password.value === confirmPassword.value ? "" : "Passwords do not match.",
    );
    set(password.value);
    confirm(confirmPassword.value);
  }
  return (
    <div className="newSecret">
      <label htmlFor="newPassword">{reset ? "New password" : "Password"}</label>
      <div className="secretLine">
        <input
          id="newPassword"
          type={shown ? "text" : "password"}
          name="password"
          required
          maxLength={512}
          autoComplete="new-password"
          aria-describedby="strengthHelp"
          onInput={update}
        />
        <button
          type="button"
          aria-label={shown ? "Hide passwords" : "Show passwords"}
          aria-pressed={shown}
          onClick={() => reveal(!shown)}
        >
          <Icon size={19} />
        </button>
      </div>
      <small id="strengthHelp" role="status">
        {!value
          ? "Use 15+ characters. Try four unrelated words or mix three of uppercase, lowercase, numbers and symbols."
          : issue || (
              <>
                <Check size={15} /> Meets password requirements
              </>
            )}
      </small>
      <label htmlFor="confirmPassword">Confirm password</label>
      <input
        id="confirmPassword"
        type={shown ? "text" : "password"}
        name="confirmPassword"
        required
        maxLength={512}
        autoComplete="new-password"
        onInput={update}
        aria-invalid={!!mismatch}
        aria-describedby="matchHelp"
      />
      <small id="matchHelp" role="status">
        {again &&
          (mismatch ? (
            "Passwords do not match."
          ) : (
            <>
              <Check size={15} /> Passwords match
            </>
          ))}
      </small>
    </div>
  );
}
