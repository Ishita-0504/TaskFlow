
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API_URL = "https://taskflow-wej5.onrender.com/api";

export default function AcceptInvitation({ onLogin }) {
    const { token } = useParams();
    const navigate = useNavigate();
    const [invitation, setInvitation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        async function verifyInvitation() {
            try {
                const response = await fetch(
                    `${API_URL}/team/verify-invitation/${token}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Invalid invitation.");
                }

                setInvitation(data.invitation);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        verifyInvitation();
    }, [token]);

    async function handleSubmit(e) {
        e.preventDefault();

        if (!name.trim() || !password || submitting) return;

        setSubmitting(true);
        setError("");

        try {
            const response = await fetch(`${API_URL}/auth/register-invited`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name.trim(),
                    email: invitation.email,
                    password,
                    invitationToken: token
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to accept invitation.");
            }

            onLogin(data);
            navigate("/", { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "#f4f7fc",
            padding: "20px"
        }}>
            <div style={{
                width: "100%",
                maxWidth: "440px",
                background: "#fff",
                padding: "35px",
                borderRadius: "16px",
                boxShadow: "0 8px 35px rgba(30,60,100,0.08)"
            }}>
                <h1 style={{
                    color: "#315b9a",
                    fontSize: "27px",
                    marginBottom: "8px"
                }}>
                    taskflow<span style={{ color: "#477be8" }}>.</span>
                </h1>

                {loading ? (
                    <p style={{ color: "#718096" }}>
                        Verifying your invitation...
                    </p>
                ) : error && !invitation ? (
                    <>
                        <h2>Invitation unavailable</h2>
                        <p style={{ color: "#d34432", lineHeight: 1.6 }}>
                            {error}
                        </p>
                    </>
                ) : (
                    <>
                        <h2 style={{ color: "#263750", marginBottom: "8px" }}>
                            Join {invitation.workspaceName}
                        </h2>

                        <p style={{
                            color: "#718096",
                            fontSize: "14px",
                            lineHeight: 1.6,
                            marginBottom: "22px"
                        }}>
                            You've been invited to join this workspace as a{" "}
                            <strong>{invitation.role}</strong>.
                        </p>

                        <form onSubmit={handleSubmit}>
                            <label style={fieldStyle}>
                                Your Name
                                <input
                                    style={inputStyle}
                                    required
                                    placeholder="Enter your full name"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                />
                            </label>

                            <label style={fieldStyle}>
                                Email Address
                                <input
                                    style={inputStyle}
                                    type="email"
                                    value={invitation.email}
                                    readOnly
                                />
                            </label>

                            <label style={fieldStyle}>
                                Create Password
                                <input
                                    style={inputStyle}
                                    type="password"
                                    required
                                    minLength={6}
                                    placeholder="At least 6 characters"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                />
                            </label>

                            {error && (
                                <p style={{
                                    color: "#d34432",
                                    fontSize: "13px"
                                }}>
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                style={{
                                    width: "100%",
                                    padding: "13px",
                                    marginTop: "12px",
                                    border: "none",
                                    borderRadius: "9px",
                                    background: "#477be8",
                                    color: "#fff",
                                    fontWeight: 700,
                                    cursor: submitting ? "wait" : "pointer"
                                }}
                            >
                                {submitting
                                    ? "Joining workspace..."
                                    : "Accept Invitation"}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}

const fieldStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "17px",
    color: "#526174",
    fontSize: "13px",
    fontWeight: 600
};

const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #dce3ed",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none"
};
