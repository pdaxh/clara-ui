const DEFAULT_API_BASE = "/adk";
const API_BASE = import.meta.env.VITE_CLARA_API_URL ?? DEFAULT_API_BASE;
const APP_NAME = import.meta.env.VITE_CLARA_APP_NAME ?? "agents";
const USER_ID = import.meta.env.VITE_CLARA_USER_ID ?? "user";

export type ClaraEvent = {
  author?: string;
  content?: {
    role?: string;
    parts?: Array<{ text?: string }>;
  };
  partial?: boolean;
  error?: string;
};

export type Session = {
  id: string;
};

export async function createSession(): Promise<Session> {
  const response = await fetch(
    `${API_BASE}/apps/${APP_NAME}/users/${USER_ID}/sessions`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to create session: ${response.status}`);
  }

  return response.json();
}

export async function runAgentSse(
  sessionId: string,
  message: string,
  onEvent: (event: ClaraEvent) => void,
): Promise<void> {
  const payload = {
    appName: APP_NAME,
    userId: USER_ID,
    sessionId,
    newMessage: {
      role: "user",
      parts: [{ text: message }],
    },
    streaming: true,
  };

  const response = await fetch(`${API_BASE}/run_sse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok || !response.body) {
    throw new Error(`Failed to run agent: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";

    for (const chunk of chunks) {
      const line = chunk
        .split("\n")
        .find((item) => item.startsWith("data:"));
      if (!line) {
        continue;
      }

      const data = line.replace(/^data:\s?/, "").trim();
      if (!data) {
        continue;
      }

      try {
        const event = JSON.parse(data) as ClaraEvent;
        onEvent(event);
      } catch {
        continue;
      }
    }
  }
}
