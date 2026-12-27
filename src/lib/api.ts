import type {
  AuthUser,
  CoachEvaluation,
  CoachProvider,
  ModuleId,
  SocraticMessage,
  SocraticTurnResponse,
  UserProgressPayload,
} from '../../shared/types.ts';

export interface AuthMeResponse {
  user: AuthUser | null;
  accessGateRequired: boolean;
  accessUnlocked: boolean;
  allowRegistration?: boolean;
  googleSsoEnabled: boolean;
  storageMode: 'postgres' | 'local-json';
  coachProvider: CoachProvider;
  coachModel: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `HTTP-Fehler ${res.status}`);
  }
  return data;
}

export const api = {
  getMe(): Promise<AuthMeResponse> {
    return requestJson<AuthMeResponse>('/api/auth/me');
  },

  unlockAccess(code: string): Promise<{ unlocked: boolean }> {
    return requestJson('/api/auth/unlock-access', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  register(payload: {
    email: string;
    displayName: string;
    password: string;
    guestProgress: UserProgressPayload;
  }): Promise<{ user: AuthUser; progress: UserProgressPayload }> {
    return requestJson('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: {
    email: string;
    password: string;
    guestProgress: UserProgressPayload;
  }): Promise<{ user: AuthUser; progress: UserProgressPayload }> {
    return requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  logout(): Promise<{ ok: boolean }> {
    return requestJson('/api/auth/logout', { method: 'POST' });
  },

  getProgress(): Promise<{ progress: UserProgressPayload }> {
    return requestJson('/api/progress');
  },

  saveProgress(progress: UserProgressPayload): Promise<{ progress: UserProgressPayload }> {
    return requestJson('/api/progress', {
      method: 'PUT',
      body: JSON.stringify({ progress }),
    });
  },

  evaluateCoach(
    moduleId: ModuleId,
    submission: string,
    signal?: AbortSignal
  ): Promise<{ evaluation: CoachEvaluation }> {
    return requestJson('/api/coach/evaluate', {
      method: 'POST',
      body: JSON.stringify({ moduleId, submission }),
      signal,
    });
  },

  socraticTurn(
    payload: {
      moduleId: ModuleId;
      messages: SocraticMessage[];
      practiceDraft?: string;
    },
    signal?: AbortSignal
  ): Promise<{ turn: SocraticTurnResponse }> {
    return requestJson('/api/tutor/socratic', {
      method: 'POST',
      body: JSON.stringify(payload),
      signal,
    });
  },
};
