"use client";

import {useEffect, useState} from "react";
import {useParams} from "next/navigation";
import Link from "next/link";
import Button from "@/components/Button";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export default function SessionDetailPage() {
    const params = useParams();
    const sessionId = params.id as string;

    const [data, setData] = useState<any>(null);
    const [limit, setLimit] = useState(5);
    const [offset, setOffset] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchSession = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await fetch(
                `${BASE_URL}/sessions/${sessionId}?limit=${limit}&offset=${offset}`,
                {cache: "no-store"}
            );

            if (!res.ok) {
                throw new Error("Session not found");
            }

            const response = await res.json();
            setData(response);

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!sessionId) return;
        fetchSession();
    }, [sessionId, limit, offset]);

    if (loading) return <p style={{padding: 40}}>Loading...</p>;
    if (!data) return <p style={{padding: 40}}>No session data</p>;

    return (
        <div className="container">
            <h2>Session <i>{data.sessionId}</i> Details</h2>
            <h3>Status: {data.status}</h3>

            {loading && <p>Loading...</p>}
            {error && <div style={{ marginTop: 16, marginBottom: 16}} className="error-box">{error}</div>}

            <p>
                Showing {offset + 1}–
                {Math.min(offset + limit, data.pagination.total)} of{" "}
                {data.pagination.total}
            </p>

            <div style={{marginBottom: 20}}>
                <Link href="/">Home</Link> /{" "}
                <Link href="/sessions">Sessions</Link> /{" "}
                <strong>{sessionId}</strong>
            </div>

            {data?.events?.length > 0 && (
                data.events.map((event: any) => (
                    <div key={event._id} className="section">
                        <p><strong>Event ID: {event.payload?.text}</strong></p>
                        <p>Event Type: {event.type}</p>
                        <p><small>Timestamp: {new Date(event.timestamp).toLocaleString()}</small></p>
                    </div>
                ))
            )}

            <div style={{marginTop: 20}}>
                <Button disabled={!data.pagination.hasPrevious}
                        onClick={() =>
                            setOffset(Math.max(offset - limit, 0))
                        }
                >Previous</Button>

                <Button disabled={!data.pagination.hasNext}
                        onClick={() =>
                            setOffset(offset + limit)
                        }
                >Next</Button>
            </div>
        </div>
    );
}