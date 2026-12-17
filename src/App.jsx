import React, { useState, useEffect, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import ReactGA from "react-ga";
import Error from "./error.jsx";
import { Navbar } from "./components";
import GlobalLoader from "./components/ui/GlobalLoader";

// Lazy load page components
const Hero = React.lazy(() => import("./components/hero/hero.jsx"));
const Events = React.lazy(() => import("./components/events/events.jsx"));
const Guidelines = React.lazy(() => import("./components/guidelines/guildelines.jsx"));
const ProblemStatements = React.lazy(() => import("./components/projects/ProblemStatements.jsx"));
const Judges = React.lazy(() => import("./components/judges/judges.jsx"));
const Info = React.lazy(() => import("./components/info/Info.jsx"));
const Register = React.lazy(() => import("./components/register/register.jsx"));
const LeaderLogin = React.lazy(() => import("./components/leaderLogin/LeaderLogin.jsx"));
const Dashboard = React.lazy(() => import("./components/dashboard/Dashboard.jsx"));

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
                    path="/problem-statements"
                    element={
                        <div className="set1-bg">
                            <Navbar />
                            <ProblemStatements />
                        </div>
                    }
                />
                <Route
                    path="/info"
                    element={
                        <div>
                            <Navbar />
                            <Info />
                        </div>
                    }
                />
                {/* Old addresses keep working */}
                <Route path="/set1" element={<Navigate to="/problem-statements" replace />} />
                <Route path="/set2" element={<Navigate to="/problem-statements?set=2" replace />} />
                <Route path="/about" element={<Navigate to="/info" replace />} />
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
                    path="/dashboard"
                    element={
                        <div>
                            <Navbar />
                            <Dashboard />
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
