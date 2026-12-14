import '../styles/globals.css';
import '../styles/helpers/textHelpers.css';
import 'bootstrap/dist/css/bootstrap.min.css';
// Roblox CSS
import '../styles/roblox/icons.css';
import Navbar from '../components/navbar';
import React, {useEffect} from 'react';
import Head from 'next/head';
import Footer from '../components/footer';
import NextNProgress from "nextjs-progressbar";
import LoginModalStore from '../stores/loginModal';
import AuthenticationStore from '../stores/authentication';
import NavigationStore from '../stores/navigation';
import {getTheme, themeType} from '../services/theme';
import MainWrapper from '../components/mainWrapper';
import GlobalAlert from '../components/globalAlert';
import ThumbnailStore from "../stores/thumbnailStore";
import getFlag from "../lib/getFlag";
import Chat from "../components/chat";
import FeedbackStore from "../stores/feedback";
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime.js'

if (typeof window !== 'undefined') {
    console.log(String.raw`
      _______      _________      _____       ______     _
     / _____ \\    |____ ____|    / ___ \\     | ____ \\   | |
    / /     \\_\\       | |       / /   \\ \\    | |   \\ \\  | |
    | |               | |      / /     \\ \\   | |   | |  | |
    \\ \\______         | |      | |     | |   | |___/ /  | |
     \\______ \\        | |      | |     | |   |  ____/   | |
            \\ \\       | |      | |     | |   | |        | |
     _      | |       | |       \\ \\     / /   | |        |_|
    \\ \\_____/ /       | |        \\ \\___/ /    | |         _
     \\_______/        |_|         \\_____/     |_|        |_|

     Keep your account safe! Do not paste any text here.`);
}

function RobloxApp({Component, pageProps}) {
    const isChristmas = false
    useEffect(() => {
        dayjs.extend(relativeTime);
        const el = typeof window !== 'undefined' && document.getElementsByTagName('body');
        if (el && el.length) {
            const theme = getTheme();
            const divBackground =
                theme === themeType.obc2016
                ? 'url(/img/Unofficial/obc_theme_2016_bg.png) repeat-x #222224'
                : document.getElementById('theme-2016-enabled')
                ? '#e3e3e3'
                : '#fff';
            el[0].setAttribute('style', 'background: ' + divBackground);
        }
    }, [pageProps]);

    return <div style={pageProps.disableWebsiteTheming ? {minHeight: '100vh'} : null}>
        <Head>
            <link rel="preconnect" href="https://fonts.googleapis.com"/>
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin={''}/>
            <title>{pageProps.title || 'Relux'}</title>
            <link rel='icon' type="image/vnd.microsoft.icon" href='/favicon.ico'/>
            <meta name='viewport' content='width=device-width, initial-scale=1'/>
        </Head>
        <AuthenticationStore.Provider>
            {pageProps.disableWebsiteTheming ? null : <>
                <LoginModalStore.Provider>
                    <NavigationStore.Provider>
                        <Navbar/>
                    </NavigationStore.Provider>
                </LoginModalStore.Provider>
                <GlobalAlert/>
            </>}
            <FeedbackStore.Provider>
                <MainWrapper mainFlex={pageProps.disableWebsiteTheming}>
                    {getFlag('clientSideRenderingEnabled', false) ?
                        <NextNProgress options={{showSpinner: true}} color='var(--primary-color)' height={4}/> : null}
                    <ThumbnailStore.Provider>
                        <Component {...pageProps} />
                        <Chat/>
                    </ThumbnailStore.Provider>
                </MainWrapper>
            </FeedbackStore.Provider>
            {pageProps.disableWebsiteTheming ? null : <Footer/>}
        </AuthenticationStore.Provider>
    </div>
}

export default RobloxApp;
