import "./schedule.css";
import React, { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import { fetchWebsiteSection } from "../../services/websiteDataApi";

const Schedule = () => {
  const [scheduleItems, setScheduleItems] = React.useState([]);

  React.useEffect(() => {
    let cancelled = false;

    fetchWebsiteSection("schedule")
      .then((items) => {
        if (!cancelled) setScheduleItems(items);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Unable to load schedule:", error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const desktopRef = useRef(null);
  const mobileRef = useRef(null);

  const { scrollYProgress: desktopScroll } = useScroll({
    target: desktopRef,
    offset: ["start center", "end center"],
  });

  const { scrollYProgress: mobileScroll } = useScroll({
    target: mobileRef,
    offset: ["start center", "end center"],
  });

  const desktopLineScale = useTransform(desktopScroll, [0, 1], [0, 1]);
  const mobileLineScale = useTransform(mobileScroll, [0, 1], [0, 1]);

  return (
    <React.Fragment>
      <div className="mainSchedule" id="schedule">
        <div className="parent-schedule">
          <div className="schedule-title">
            <img src="/images/rrr.webp" alt="arrow-logo" />
            Schedule
          </div>
          <img
            src="/gifs/dog.gif"
            alt="Pixel Dog"
            className="absolute top-[20vh] right-4 w-20 md:top-[68vh] md:left-[15vw] md:w-[150px] pointer-events-none image-pixelated transform"
          />
          <div className="timeline" id="timeline" ref={desktopRef}>
            {/* Static Track Line */}
            <div className="timeline-track" />

            {/* Animated Progress Line */}
            <m.div
              className="timeline-progress"
              style={{ scaleY: desktopLineScale }}
            />

            {scheduleItems.map((item, index) => (
              <m.div
                key={item._id}
                initial={{ opacity: 0, x: index % 2 === 0 ? -100 : 100 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="container"
              >
                <h2
                  className={`container-title ${index % 2 !== 0 ? "text-right" : ""}`}
                >
                  {item.title}
                </h2>
                <h1 className="date">
                  <div>{item.day}</div>
                </h1>
                <p
                  className="container-description"
                  dangerouslySetInnerHTML={{ __html: item.details }}
                />
                <span className="circle"></span>
              </m.div>
            ))}
          </div>
        </div>
      </div>
      <div className="mainSchedule" id="schedule">
        <div className="parent-schedule-mobile">
          <div className="schedule-title-mobile">
            <img src="/images/rrr.webp" alt="arrow-logo" />
            Schedule
          </div>
          <div className="timeline-mobile" id="timeline" ref={mobileRef}>
            {/* Static Track Line Mobile */}
            <div className="timeline-track-mobile" />

            {/* Animated Progress Line Mobile */}
            <m.div
              className="timeline-progress-mobile"
              style={{ scaleY: mobileLineScale }}
            />

            {scheduleItems.map((item) => (
              <m.div
                key={item._id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="container-mobile"
              >
                <h2 className="container-title-mobile">{item.title}</h2>
                <h2 className="date-mobile">
                  <div>{item.day}</div>
                </h2>
                <p
                  className="container-description-mobile"
                  dangerouslySetInnerHTML={{ __html: item.details }}
                />
                <span className="circle-mobile"></span>
              </m.div>
            ))}
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default Schedule;
