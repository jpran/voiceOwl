"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import Button from "@/components/Button";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export default function SessionsPage() {
    const [sessions, setSessions] = useState<any[]>([]);
    const [pagination, setPagination] = useState<any>(null);
    const [limit, setLimit] = useState(10);
    const [offset, setOffset] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [actionError, setActionError] = useState<{ sessionId: string; message: string; } | null>(null);

    const fetchSessions = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await fetch(`${BASE_URL}/sessions?limit=${limit}&offset=${offset}`, {
                cache: "no-store"
            });
            const data = await res.json();
            console.log("Sessions:", data);
            setSessions(data.sessions);
            setPagination(data.pagination);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async (sessionId: string) => {
        try {
            setActionLoading(sessionId);
            setActionError(null);

            const res = await fetch(
                `${BASE_URL}/sessions/${sessionId}/complete`,
                {method: "PATCH"}
            );

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message);
            }

            await fetchSessions();
        } catch (err: any) {
            setActionError({
                sessionId,
                message: err.message,
            });
        } finally {
            setActionLoading(null);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, [limit, offset]);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => setError(""), 4000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    if (loading) return <p>Loading...</p>;

    if (!sessions.length)
        return (
            <div className="container">
                <h1>All Sessions</h1>
                <p>No sessions found.</p>
            </div>
        );

    return (
        <div className="container">
            <h2>All Sessions</h2>

            {loading && <p>Loading...</p>}
            {error && <div style={{ marginTop: 16, marginBottom: 16}} className="error-box">{error}</div>}

            {sessions.map((session) => (
                <div key={session.sessionId} className="section">
                    <p><strong>ID:</strong> {session.sessionId}</p>
                    <p><strong>Status:</strong> {session.status}</p>
                    <p><strong>Events:</strong> {session.eventCount}</p>
                    <p><small>Started: {new Date(session.startedAt).toLocaleString()}</small></p>
                    <Button disabled={
                        session.status === "completed" || actionLoading === session.sessionId
                    }
                            onClick={() => handleComplete(session.sessionId)}
                    >
                        {actionLoading === session.sessionId ? "Completing..." :
                            session.status === "completed" ? "Completed" : "Complete"}
                    </Button>
                    <Link className="button" style={{textDecoration: 'none', fontSize: '13px'}}
                          href={`/sessions/${session.sessionId}`}>View Events
                    </Link>
                    {actionError?.sessionId === session.sessionId && (
                        <div className="error-box">{actionError?.message}</div>
                    )}
                </div>
            ))}

            <div style={{marginTop: 20}}>
                <Button disabled={!pagination.hasPrevious}
                        onClick={() =>
                            setOffset(Math.max(offset - limit, 0))
                        }
                >Previous
                </Button>

                <Button disabled={!pagination.hasNext}
                        onClick={() =>
                            setOffset(offset + limit)
                        }
                >Next
                </Button>
            </div>
        </div>
    );
}