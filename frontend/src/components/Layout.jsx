import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import SignInDialog from "./SignInDialog.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout() {
    const { pathname } = useLocation();
    const { user, loading, openSignIn } = useAuth();
    const initialSignInHandled = useRef(false);

    useEffect(() => {
        window.scroll(0, 0);
    }, [pathname]); // a new page starts at the top

    useEffect(() => {
        if (initialSignInHandled.current || pathname !== "/" || loading) return;
        initialSignInHandled.current = true;
        if (!user) openSignIn();
    }, [pathname, loading, user, openSignIn]);

    return (
        <>
          <Navbar/>
          <main>
            <Outlet/>
          </main>
          <Footer/>
          <SignInDialog/>
        </>
    );
}
