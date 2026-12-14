import { useRef, useState } from "react";
import { createUseStyles } from "react-jss";
import { login } from "../../../services/auth";
import useButtonStyles from "../../../styles/buttonStyles";
import ActionButton from "../../actionButton";
import getFlag from "../../../lib/getFlag";

// Username/password login is the supported Relux flow. Cookie-based Roblox login is disabled by default.
const loginThroughCookieRequired = getFlag('requireLoginThroughCookie', false);

const useStyles = createUseStyles({
    header: {
        fontSize: '35px',
    },
    input: {
        width: 'calc(100% - 90px)',
        display: 'inline-block',
    },
    inputLabel: {
        width: '90px',
        display: 'inline-block',
        color: 'var(--text-color-primary)',
    },
    signInButtonWrapper: {
        float: 'right',
    },
    loginWrapper: {
        maxWidth: '325px',
    }
});

const LoginArea = () => {
    const buttonStyles = useButtonStyles();
    const s = useStyles();
    const usernameRef = useRef(null);
    const passwordRef = useRef(null);
    const [locked, setLocked] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const onLoginClick = () => {
        setFeedback(null);
        if (loginThroughCookieRequired) {
            setFeedback('Cookie-based login is disabled for Relux. Please use your username and password.');
            return;
        }

        const username = usernameRef.current?.value?.trim();
        const password = passwordRef.current?.value;
        if (!username || !password) {
            setFeedback('Enter your username and password.');
            return;
        }

        setLocked(true);
        login({ username, password })
            .then(() => {
                window.location.href = '/home';
            })
            .catch(e => {
                setFeedback(e.response?.data?.errors?.[0]?.message || e.message || 'Sign in failed. Please try again.');
            })
            .finally(() => {
                setLocked(false);
            });
    };

    return <div className='row'>
        <div className='col-12'>
            <h1 className={s.header}>Sign In to Relux</h1>
            {feedback && <p className='mb-2 mt-1 text-danger' role='alert'>{feedback}</p>}
        </div>
        <div className='col-12'>
            <div className={'ms-4 me-4 ' + s.loginWrapper}>
                <div>
                    <div className={s.inputLabel}>
                        <label className='fw-bold me-4' htmlFor='relux-username'>Username:</label>
                    </div>
                    <div className={s.input}>
                        <input id='relux-username' disabled={locked} type='text' autoComplete='username' className='w-100' ref={usernameRef} />
                    </div>
                </div>
                <div className='mt-2'>
                    <div className={s.inputLabel}>
                        <label className='fw-bold me-4' htmlFor='relux-password'>Password:</label>
                    </div>
                    <div className={s.input}>
                        <input id='relux-password' disabled={locked} type='password' autoComplete='current-password' className='w-100' ref={passwordRef} onKeyDown={e => { if (e.key === 'Enter') onLoginClick(); }} />
                    </div>
                </div>
                <div className='mt-2'>
                    <div className={s.signInButtonWrapper}>
                        <ActionButton disabled={locked} label='Sign In' className={buttonStyles.continueButton} onClick={onLoginClick}></ActionButton>
                    </div>
                </div>
            </div>
        </div>
    </div>;
};

export default LoginArea;
