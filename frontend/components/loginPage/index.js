import React, { useState } from "react";
import { createUseStyles } from "react-jss";
import LoginArea from "./components/loginArea";

const useStyles = createUseStyles({
    root: {
        minHeight: "calc(100vh - 120px)",
        display: "grid",
        placeItems: "center",
        padding: "32px 16px",
        background: "radial-gradient(ellipse at 50% 35%, #26344c 0%, #111722 48%, #090c12 100%)",
        color: "#fff",
    },
    stage: {
        width: "100%",
        maxWidth: 480,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
    },
    logo: {
        color: "#fff",
        fontSize: "clamp(54px, 9vw, 82px)",
        fontWeight: 900,
        letterSpacing: "-5px",
        lineHeight: 1,
        marginBottom: 56,
        textShadow: "0 4px 24px rgba(0,0,0,.4)",
    },
    choices: {
        width: "min(100%, 340px)",
        display: "flex",
        flexDirection: "column",
        gap: 14,
    },
    primary: {
        minHeight: 56,
        border: 0,
        borderRadius: 7,
        background: "#fff",
        color: "#20242b",
        fontSize: 17,
        fontWeight: 700,
        cursor: "pointer",
        "&:hover": { background: "#e9edf4" },
    },
    secondary: {
        minHeight: 56,
        border: "1px solid rgba(255,255,255,.72)",
        borderRadius: 7,
        background: "rgba(8,12,22,.48)",
        color: "#fff",
        fontSize: 17,
        fontWeight: 700,
        cursor: "pointer",
        "&:hover": { background: "rgba(255,255,255,.12)" },
    },
    panel: {
        position: "relative",
        width: "100%",
        padding: "34px 28px 30px",
        border: "1px solid rgba(255,255,255,.13)",
        borderRadius: 10,
        background: "rgba(18,22,30,.94)",
        boxShadow: "0 18px 70px rgba(0,0,0,.45)",
        textAlign: "left",
        "& h1": { color: "#fff", textAlign: "center", marginBottom: 26 },
        "& > div": { color: "#fff" },
    },
    back: {
        position: "absolute",
        top: 8,
        left: 12,
        border: 0,
        background: "transparent",
        color: "#fff",
        fontSize: 28,
        cursor: "pointer",
    },
    smallLogo: {
        textAlign: "center",
        color: "#fff",
        fontSize: 34,
        fontWeight: 900,
        letterSpacing: "-2px",
        marginBottom: 16,
    },
    legal: {
        marginTop: 24,
        color: "#c5ccd7",
        fontSize: 12,
        "& a": { color: "#9bcaff" },
    },
});

const Login = ({ fullScreen = false }) => {
    const s = useStyles();
    const [screen, setScreen] = useState("welcome");

    const startSignup = () => {
        window.location.href = "/auth/application";
    };

    return <main className={s.root} style={fullScreen ? { minHeight: "100vh" } : undefined}>
        <div className={s.stage}>
            {screen === "welcome" ? <>
                <div className={s.logo}>RELUX</div>
                <div className={s.choices}>
                    <button type="button" className={s.primary} onClick={startSignup}>Sign Up</button>
                    <button type="button" className={s.secondary} onClick={() => setScreen("signin")}>Sign In</button>
                </div>
                <div className={s.legal}>
                    <a href="/auth/tos">Terms</a> · <a href="/auth/privacy">Privacy</a>
                </div>
            </> : <section className={s.panel}>
                <button type="button" className={s.back} aria-label="Back" onClick={() => setScreen("welcome")}>×</button>
                <div className={s.smallLogo}>RELUX</div>
                <LoginArea />
            </section>}
        </div>
    </main>;
};

export default Login;
