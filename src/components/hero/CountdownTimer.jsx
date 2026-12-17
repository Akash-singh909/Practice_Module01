import React, { useState, useEffect } from "react";
import "./hero.css";
import { API_BASE_URL } from "../../config/api";

const CountdownTimer = () => {
    const [countdown, setCountdown] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    });

    useEffect(() => {
        let interval;

        const startTimer = (targetDate) => {
            const countDate = new Date(targetDate).getTime();

            const update = () => {
                const now = new Date().getTime();
                const diff = countDate - now;

                if (diff < 0) {
                    setCountdown({ days: "00", hours: "00", minutes: "00", seconds: "00" });
                    return;
                }

                const second = 1000;
                const minute = second * 60;
                const hour = minute * 60;
                const day = hour * 24;

                const textDay = Math.floor(diff / day);
                const textHour = Math.floor((diff % day) / hour);
                const textMinute = Math.floor((diff % hour) / minute);
                const textSecond = Math.floor((diff % minute) / second);

                const pad = (num) => num.toString().padStart(2, "0");

                setCountdown({
                    days: pad(textDay),
                    hours: pad(textHour),
                    minutes: pad(textMinute),
                    seconds: pad(textSecond),
                });
            };

            update(); // Run immediately
            interval = setInterval(update, 1000);
        };

        fetch(`${API_BASE_URL}/website-data/get`, {
            method: "POST",
            headers: { "Content-Type": "application/json" }
        })
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data && data.data.date_time) {
                    let targetDate = data.data.date_time;
                    // Check if date is in dd/mm/yyyy format
                    const ddmmyyyyRegex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
                    const match = targetDate.match(ddmmyyyyRegex);

                    if (match) {
                        const day = parseInt(match[1], 10);
                        const month = parseInt(match[2], 10) - 1; // Month is 0-indexed
                        const year = parseInt(match[3], 10);
                        // Default to 10:00:00 AM as per previous hardcoded value or set to midnight
                        // Let's set it to 10:00:00 to assume start of event
                        const parsedDate = new Date(year, month, day, 10, 0, 0);
                        startTimer(parsedDate);
                    } else {
                        // Fallback for standard ISO or other string formats
                        startTimer(targetDate);
                    }
                } else {
                    // Fallback date
                    startTimer("February 28, 2026 10:00:00");
                }
            })
            .catch(err => {
                console.error(err);
                startTimer("February 28, 2026 10:00:00");
            });

        return () => {
            if (interval) clearInterval(interval);
        };
    }, []);

    return (
        <div className="countdown-main">
            <div className="countdown anim">
                <div className="day-card anim">
                    <h3 className="day">{countdown.days}</h3>
                    <h3>Days</h3>
                </div>
                <div className="sep">:</div>
                <div className="hour-card anim">
                    <h3 className="hours">{countdown.hours}</h3>
                    <h3>Hours</h3>
                </div>
                <div className="sep">:</div>
                <div className="min-card anim">
                    <h3 className="minutes">{countdown.minutes}</h3>
                    <h3>Minutes</h3>
                </div>
                <div className="sep">:</div>
                <div className="sec-card anim">
                    <h3 className="seconds">{countdown.seconds}</h3>
                    <h3>Seconds</h3>
                </div>
            </div>
        </div>
    );
};

export default React.memo(CountdownTimer);
