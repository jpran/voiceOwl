"use client";

import Link from "next/link";

export default function Navbar() {
    return (
        <nav
            style={{
                padding: "12px 40px",
                borderBottom: "1px solid #ddd",
                display: "flex",
                gap: 20,
                alignItems: "center",
                position: "fixed",
                backgroundColor: "#4c82f3",
                width: "100%",
                overflow: "auto"
            }}
        >
            <Link className="nav-link" href="/">
                <strong>Home</strong>
            </Link>

            <Link className="nav-link" href="/sessions">
                <strong>All Sessions</strong>
            </Link>
        </nav>
    );
}