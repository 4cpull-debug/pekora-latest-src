import { useRef, useState } from "react";
import { createUseStyles } from "react-jss";
import { login } from "../../../services/auth";
import useButtonStyles from "../../../styles/buttonStyles";
import ActionButton from "../../actionButton";

const useStyles = createUseStyles({
    header: {
        fontSize: "clamp(25px, 5vw, 32px)",
        lineHeight: 1.2,
        textAlign: "center",
        margin: "0 0 26px",
        color: "#fff",
    },
    loginWrapper: {
        width: "100%",
        maxWidth: 360,
        margin: "0 auto",
    },
    field: {
        marginBottom: 18,
    },
    label: {
        display: "block",
        marginBottom: 7,
        color: "#e8edf5",
        fontSize: 14,
        fontWeight: 700,
    },
    input: {
        display: "block",
        width: "100%",
        minHeight: 46,
        boxSizing: "border-box",
        padding: "10px 13px",
        border: "1px solid rgba(255,255,255,.2)",
        borderRadius: 6,
        outline: "none",
        background: "#0e1420",
        color: "#fff",
        fontSize: 15,
        "&:focus": {
            borderColor: "#8bbcff",
            boxShadow: "0 0 0 3px rgba(139,188,255,.16)",
        },
        "&:disabled": {
            opacity: .65,
            cursor: "wait",
        },
    },
    feedback: {
        margin: "0 0 14px",
        color: "#ff9292",
        fontSize: 14,
        textAlign: "center",
    },
    button: {
        display: "flex",
        justifyContent: "center",
        marginTop: 22,
        "& > *": { minWidth: 150 },
    },
});

const LoginArea = () => {
    const buttonStyles = useButtonStyles();
    const s = useStyles();
    const usernameRef = useRef(null);
    const passwordRef = useRef(null);
    const totpRef = useRef(null);
    const [locked, setLocked] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const onLoginClick = () => {
        if (locked) return;
        setFeedback(null);
        const username = usernameRef.current?.value?.trim();
        const password = passwordRef.current?.value;
        const totpCode = totpRef.current?.value?.trim();
        if (!username || !password) {
            setFeedback("Enter your username and password.");
            return;
        }

        setLocked(true);
        login({ username, password, totpCode })
            .then(() => {
                window.location.href = "/home";
            })
            .catch(e => {
                setFeedback(e.response?.data?.errors?.[0]?.message || e.message || "Sign in failed. Please try again.");
            })
            .finally(() => {
                setLocked(false);
            });
    };

    const handleEnter = event => {
        if (event.key === "Enter") {
            event.preventDefault();
            onLoginClick();
        }
    };

    return <div>
        <h1 className={s.header}>Sign In to RELUX</h1>
        {feedback && <p className={s.feedback} role="alert">{feedback}</p>}
        <div className={s.loginWrapper}>
            <div className={s.field}>
                <label className={s.label} htmlFor="relux-username">Username</label>
                <input
                    id="relux-username"
                    disabled={locked}
                    type="text"
                    autoComplete="username"
                    className={s.input}
                    ref={usernameRef}
                    onKeyDown={handleEnter}
                />
            </div>
            <div className={s.field}>
                <label className={s.label} htmlFor="relux-password">Password</label>
                <input
                    id="relux-password"
                    disabled={locked}
                    type="password"
                    autoComplete="current-password"
                    className={s.input}
                    ref={passwordRef}
                    onKeyDown={handleEnter}
                />
            </div>
            <div className={s.field}>
                <label className={s.label} htmlFor="relux-totp">Authenticator code (if enabled)</label>
                <input
                    id="relux-totp"
                    disabled={locked}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    className={s.input}
                    ref={totpRef}
                    onKeyDown={handleEnter}
                />
            </div>
            <div className={s.button}>
                <ActionButton
                    disabled={locked}
                    label={locked ? "Signing In..." : "Sign In"}
                    className={buttonStyles.continueButton}
                    onClick={onLoginClick}
                />
            </div>
        </div>
    </div>;
};

export default LoginArea;
