import type { GateType, GradeLevel } from "@/types/database";

export interface LocalSessionPayload {
  studentName: string;
  gradeLevel: GradeLevel;
  initialGate: GateType;
}

const VALID_GRADES: GradeLevel[] = ["VII", "VIII", "IX"];
const VALID_GATES: GateType[] = ["al_islam", "kemuhammadiyahan"];

export function isLocalSessionId(sessionId: string | undefined | null): boolean {
  if (!sessionId) return false;
  return sessionId.startsWith("local_session_") || sessionId.startsWith("demo_session_");
}

function toBase64Url(str: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "utf-8").toString("base64url");
  }
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64url: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(b64url, "base64url").toString("utf-8");
  }
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodeLocalSessionId(payload: LocalSessionPayload): string {
  const compact = JSON.stringify({
    n: payload.studentName.trim(),
    g: payload.gradeLevel,
    p: payload.initialGate,
  });
  return `local_session_${toBase64Url(compact)}`;
}

export function decodeLocalSessionId(sessionId: string): LocalSessionPayload {
  const fallback: LocalSessionPayload = {
    studentName: "Siswa Mandiri",
    gradeLevel: "VII",
    initialGate: "al_islam",
  };

  try {
    if (sessionId.startsWith("local_session_")) {
      const raw = sessionId.slice("local_session_".length);
      const parsed = JSON.parse(fromBase64Url(raw)) as {
        n?: string;
        g?: GradeLevel;
        p?: GateType;
      };
      return {
        studentName: parsed.n?.trim() || fallback.studentName,
        gradeLevel: VALID_GRADES.includes(parsed.g as GradeLevel)
          ? (parsed.g as GradeLevel)
          : fallback.gradeLevel,
        initialGate: VALID_GATES.includes(parsed.p as GateType)
          ? (parsed.p as GateType)
          : fallback.initialGate,
      };
    }

    if (sessionId.startsWith("demo_session_")) {
      const raw = sessionId.slice("demo_session_".length);
      const name = fromBase64Url(raw).trim();
      return {
        ...fallback,
        studentName: name || "Siswa Demo",
      };
    }
  } catch {
    // Abaikan jika format tidak valid
  }

  return fallback;
}
