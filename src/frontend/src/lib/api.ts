const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export interface SessionResponse {
    sessionId: string;
    status: string;
    eventCount: number;
    startedAt: string;
    endedAt?: string;
    events: EventResponse[];
}

export interface EventResponse {
    _id: string;
    eventId: string;
    type: string;
    payload: any;
    timestamp: string;
}

async function request<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    try {
        const res = await fetch(`${BASE_URL}${endpoint}`, {
            headers: {
                "Content-Type": "application/json",
                ...(options?.headers || {})
            },
            ...options
        });

        let data: any = null;

        try {
            data = await res.json();
        } catch {
            data = null;
        }

        if (!res.ok) {
            throw new Error(data?.message || "Request failed");
        }

        return data as T;

    } catch (error: any) {
        throw new Error(error.message || "Network error");
    }
}

export const createSession = async (sessionId: string) => {
    return request<SessionResponse>("/sessions", {
        method: "POST",
        body: JSON.stringify({ sessionId })
    });
};

export const getSession = async (
    sessionId: string,
    limit: number,
    offset: number
) => {
    return request<SessionResponse>(
        `/sessions/${sessionId}?limit=${limit}&offset=${offset}`
    );
};

export const addEvent = async (
    sessionId: string,
    eventId: string,
    eventType: string,
    eventText: string
) => {
    return request<EventResponse>(
        `/sessions/${sessionId}/events`,
        {
            method: "POST",
            body: JSON.stringify({
                eventId,
                type: eventType,
                payload: { text: eventText }
            })
        }
    );
};

export const completeSession = async (sessionId: string) => {
    return request<SessionResponse>(
        `/sessions/${sessionId}/complete`,
        {
            method: "PATCH"
        }
    );
};
