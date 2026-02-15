"use client";

import {useState} from "react";
import {useEffect} from "react";
import Button from "@/components/Button";
import {Input} from "@/components/Input";
import {Select} from "@/components/Select";

import {createSession, getSession, addEvent, completeSession} from "@/lib/api";

export default function Home() {
    const [sessionIdInput, setSessionIdInput] = useState("");
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
    const [eventText, setEventText] = useState("");
    const [data, setData] = useState<any>(null);

    const [limit, setLimit] = useState(5);
    const [offset, setOffset] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [language, setLanguage] = useState("en");
    const [eventType, setEventType] = useState("user_speech");

    const validateEvent = () => {
        if (!eventText.trim()) {
            setError("Event text cannot be empty");
            return false;
        }
        return true;
    };

    const fetchSession = async () => {
        if (!activeSessionId) return;

        const session = await getSession(activeSessionId, limit, offset);
        setData(session);
    };

    const handleCreate = async () => {
        if (!sessionIdInput.trim()) return;

        try {
            await createSession(sessionIdInput);
            setActiveSessionId(sessionIdInput);
            setOffset(0);
        } catch (err: any) {
            setError(err.message || "Failed to create session");
        } finally {
            setLoading(false);
        }
    };

    const handleAddEvent = async () => {
        if (!activeSessionId || !validateEvent()) return;

        try {
            setLoading(true);
            setError("");

            const eventId = Date.now().toString();
            await addEvent(activeSessionId, eventId, eventType, eventText);

            await fetchSession();
            setEventText("");

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async () => {
        if (!activeSessionId) return;
        try {
            setLoading(true);
            setError("");

            await completeSession(activeSessionId);
            await fetchSession();
            setEventText("");

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!activeSessionId) return;
        fetchSession();
    }, [activeSessionId, limit, offset]);

    useEffect(() => {
        setOffset(0);
    }, [activeSessionId]);

    useEffect(() => {
        console.log("Session Data:", data);
    }, [data]);

    const total = data?.pagination?.total ?? 0;
    const hasNext = offset + limit < total;

    return (
        <div className="container">
            <h2>Voice AI platform</h2>

            {error && <div style={{marginTop: 16, marginBottom: 16}} className="error-box">{error}</div>}
            {loading && <p>Loading...</p>}

            <section className="section">
                <h4>Session Management</h4>
                <Input
                    placeholder="Session ID"
                    value={sessionIdInput}
                    onChange={(e) => setSessionIdInput(e.target.value)}
                />

                <Select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="fr">French</option>
                </Select>

                <div style={{marginTop: 20}}>
                    <Button disabled={loading || !sessionIdInput.trim()} onClick={handleCreate}>Create Session</Button>
                    <Button disabled={loading || !activeSessionId} onClick={handleComplete}>Complete</Button>
                </div>

            </section>

            <section className="section">
                <h4>Add Event</h4>
                <Input
                    placeholder="Enter event text"
                    value={eventText}
                    onChange={(e) => setEventText(e.target.value)}
                />

                <Select value={eventType} onChange={(e) => setEventType(e.target.value)}>
                    <option value="user_speech">User Speech</option>
                    <option value="bot_speech">Bot Response</option>
                    <option value="system">System</option>
                </Select>

                <div style={{marginTop: 20}}>
                    <Button disabled={loading || !activeSessionId || !eventText.trim()} onClick={handleAddEvent}>Add
                        Event</Button>
                </div>
            </section>

            <section className="section">
                <h4>Session Viewer</h4>
                <div style={{marginTop: 30}}>
                    {data && (
                        <div>
                            <h5>Session Details</h5>
                            <p><strong>ID:</strong> {data.sessionId}</p>
                            <p><strong>Status:</strong> {data.status}</p>
                            <p><strong>Started:</strong> {data.startedAt}</p>
                            <p><strong>Ended:</strong> {data.endedAt ?? "—"}</p>
                            <hr/>
                        </div>
                    )}
                    {data?.events?.length > 0 && (
                        <div>
                            <h5>Events</h5>
                            <p><strong>Event Count:</strong> {data.eventCount}</p>
                            {data.events.map((event: any) => (
                                <div key={event._id} style={{
                                    border: "1px solid #ddd",
                                    padding: 10,
                                    marginBottom: 10,
                                    cursor: "pointer"
                                }}>
                                    <p><strong>Type:</strong> {event.type}</p>
                                    <p><strong>Text:</strong> {event.payload?.text}</p>
                                    <p><small>{event.timestamp}</small></p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <p>Showing {limit} events starting from offset {offset}</p>

                <div style={{marginTop: 20}}>
                    <Button disabled={offset === 0}
                            onClick={() => setOffset(Math.max(offset - limit, 0))}
                    >Previous</Button>

                    <Button disabled={!hasNext}
                            onClick={() => setOffset(offset + limit)}
                    >Next</Button>
                </div>
            </section>
        </div>
    );
}