import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
export const newSalt = () => "s2:" + randomBytes(24).toString("hex");
export function passwordHash(password, salt) {
  // Legacy accounts used Node's default cost. Resetting upgrades the record.
  return salt.startsWith("s2:")
    ? derive(password, salt, 64, {
        N: 32768,
        r: 8,
        p: 3,
        maxmem: 64 * 1024 * 1024,
      })
    : derive(password, salt, 64);
}
