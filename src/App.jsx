import React, { useState, useEffect, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import ReactGA from "react-ga";
import Error from "./error.jsx";
import { Navbar } from "./components";
import GlobalLoader from "./components/ui/GlobalLoader";

// Lazy load page components
const Hero = React.lazy(() => import("./components/hero/hero.jsx"));
const Events = React.lazy(() => import("./components/events/events.jsx"));
const Guidelines = React.lazy(() => import("./components/guidelines/guildelines.jsx"));
const Set1 = React.lazy(() => import("./components/projects/set1.jsx"));
const Set2 = React.lazy(() => import("./components/projects/set2.jsx"));
const Judges = React.lazy(() => import("./components/judges/judges.jsx"));
const About = React.lazy(() => import("./components/about/about.jsx"));
const Register = React.lazy(() => import("./components/register/register.jsx"));
const LeaderLogin = React.lazy(() => import("./components/leaderLogin/LeaderLogin.jsx"));

// Initialize GA
ReactGA.initialize("K6F7N5MR4K");

const AppRoutes = () => {
    const location = useLocation();

    useEffect(() => {
        ReactGA.pageview(location.pathname + location.search);
    }, [location]);

    return (
        <Suspense fallback={<GlobalLoader />}>
            <Routes>
                <Route
                    path="*"
                    element={
                        <div className="bg-error">
                            <Navbar /> <Error />
                        </div>
                    }
                />
                <Route
                    path="/"
                    element={
                        <div className="bg">
                            <Navbar />
                            <Hero />
                        </div>
                    }
                />
                <Route
                    path="/events"
                    element={
                        <div className="events-bg">
                            <Navbar />
                            <Events />
                        </div>
                    }
                />
                <Route
                    path="/guidelines"
                    element={
                        <div className="guidelines-bg">
                            <Navbar />
                            <Guidelines />
                        </div>
                    }
                />
                <Route
                    path="/set2"
                    element={
                        <div className="set2-bg">
                            <Navbar />
                            <Set2 />
                        </div>
                    }
                />
                <Route
                    path="/set1"
                    element={
                        <div className="set1-bg">
                            <Navbar />
                            <Set1 />
                        </div>
                    }
                />
                <Route
                    path="/about"
                    element={
                        <div>
                            <Navbar />
                            <About />
                        </div>
                    }
                />
                <Route
                    path="/judges"
                    element={
                        <div>
                            <Navbar />
                            <Judges />
                        </div>
                    }
                />
                <Route
                    path="/register"
                    element={
                        <div>
                            <Navbar />
                            <Register />
                        </div>
                    }
                />
                <Route
                    path="/leader-login"
                    element={
                        <div>
                            <Navbar />
                            <LeaderLogin />
                        </div>
                    }
                />
            </Routes>
        </Suspense>
    );
};

const App = () => {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Show loader for 3.5 seconds on initial load
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 3500);

        return () => clearTimeout(timer);
    }, []);

    return (
        <>
            {isLoading && <GlobalLoader />}
            <AppRoutes />
        </>
    );
};

export default App;
