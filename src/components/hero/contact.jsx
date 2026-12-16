import React from "react";
import PhoneBluetoothSpeakerIcon from "@mui/icons-material/PhoneBluetoothSpeaker";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import InstagramIcon from "@mui/icons-material/Instagram";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import "./contact.css";
import { ReactComponent as DiscordContact } from "../../assets/discord.svg";
import ReactGA from "react-ga";
import { contacts } from "./teamDetails"; // Import contacts from teamDetails

const contact = () => {
  const handlecontactOptions = (uniqueId) => {
    // Determine the class based on uniqueId or index if logical mapping exists,
    // but better to just use a straightforward class construction.
    // However, existing CSS relies on .contact-card, .contact-card1, .contact-card2
    // Let's assume uniqueId 1->contact-card, 2->contact-card1, 3->contact-card2 based on current CSS.
    let cardClass = "";
    if (uniqueId === 1) cardClass = ".contact-card";
    else if (uniqueId === 2) cardClass = ".contact-card1";
    else cardClass = `.contact-card${uniqueId - 1}`; // heuristic for 3+

    const el = document.querySelector(cardClass);
    if (el) el.classList.toggle("contact-card-flip");
  };

  const handleLaunch = (targetId) => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: "Contact Option",
    });
    const rocket = document.querySelector(`#${targetId}`);
    if (rocket) rocket.classList.toggle("contact-card-launch");
  };
  return (
    <React.Fragment>
      <div id="contact" className="parent-contact">
        <div className="contact-title">
          <img src="/images/rrr.webp" alt="arrow-logo" />
          Contacts
        </div>
        <div className="parent-container">
          {contacts.map((member, index) => {
            // Logic to match existing CSS classes
            // index 0 -> contact-card, contact-card-back
            // index 1 -> contact-card1, contact-card-back1
            // index 2 -> contact-card2, contact-card-back2
            const cardSuffix = index === 0 ? "" : index;
            const cardClass = `contact-card${cardSuffix}`;
            const backClass = `contact-card-back${cardSuffix}`;

            return (
              <div key={member.uniqueId}>
                <div className="contact-container">
                  <div className={cardClass}>
                    <div className="contact-card-front">
                      <img src={member.image} alt={member.name} />
                      <div className="contact-card-details">
                        <h1 className="contact-card-name">{member.name}</h1>
                        <h2 className="contact-card-description">
                          {member.position}
                        </h2>
                        <h3
                          className="contact-card-options"
                          onClick={() => handlecontactOptions(member.uniqueId)}
                        >
                          Contact Options{" "}
                          <KeyboardDoubleArrowRightIcon
                            style={{
                              width: "20px",
                              height: "20px",
                            }}
                          />
                        </h3>
                      </div>
                    </div>
                    <div
                      className={backClass}
                      style={{ "--bg-image": `url(${member.image})` }}
                    >
                      <div className="contact-card-details">
                        <h1 className="contact-card-name">{member.name}</h1>
                        <h2 className="contact-card-description">
                          {member.phone && (
                            <span
                              className="contact-card-phone"
                              onClick={() => {
                                handleLaunch(`launch-phone-${member.uniqueId}`);
                                setTimeout(() => {
                                  window.open(
                                    `https://api.whatsapp.com/send?phone=${member.phone}`
                                  );
                                }, 2000);
                              }}
                            >
                              <PhoneBluetoothSpeakerIcon
                                className="phone"
                                style={{ width: "35px", height: "35px" }}
                              />
                              +91 {member.phone}
                              <span id={`launch-phone-${member.uniqueId}`}>
                                <RocketLaunchIcon
                                  className="rocketLaunch"
                                  style={{ width: "20px", height: "20px" }}
                                />
                              </span>
                            </span>
                          )}

                          {member.email && (
                            <span
                              className="contact-card-email"
                              onClick={() => {
                                handleLaunch(`launch-email-${member.uniqueId}`);
                                setTimeout(() => {
                                  window.open(`mailto:${member.email}`);
                                }, 2000);
                              }}
                            >
                              <EmailRoundedIcon
                                className="email"
                                style={{ width: "35px", height: "35px" }}
                              />
                              {member.email}
                              <span id={`launch-email-${member.uniqueId}`}>
                                <RocketLaunchIcon
                                  className="rocketLaunch"
                                  style={{ width: "20px", height: "20px" }}
                                />
                              </span>
                            </span>
                          )}

                          {member.instagram && (
                            <span
                              className="contact-card-instagram"
                              onClick={() => {
                                handleLaunch(`launch-insta-${member.uniqueId}`);
                                setTimeout(() => {
                                  window.open(member.instagram);
                                }, 2000);
                              }}
                            >
                              <InstagramIcon
                                className="instagram"
                                style={{ width: "35px", height: "35px" }}
                              />
                              {member.instagramHandle}
                              <span id={`launch-insta-${member.uniqueId}`}>
                                <RocketLaunchIcon
                                  className="rocketLaunch"
                                  style={{ width: "20px", height: "20px" }}
                                />
                              </span>
                            </span>
                          )}

                          {member.discord && (
                            <span
                              className="contact-card-discord"
                              onClick={() => {
                                handleLaunch(
                                  `launch-discord-${member.uniqueId}`
                                );
                                setTimeout(() => {
                                  window.open(member.discordLink);
                                }, 2000);
                              }}
                            >
                              <DiscordContact
                                className="discord"
                                style={{ width: "35px", height: "35px" }}
                              />
                              {member.discord}
                              <span id={`launch-discord-${member.uniqueId}`}>
                                <RocketLaunchIcon
                                  className="rocketLaunch"
                                  style={{ width: "20px", height: "20px" }}
                                />
                              </span>
                            </span>
                          )}
                        </h2>
                        <h3
                          className="contact-card-options"
                          onClick={() => handlecontactOptions(member.uniqueId)}
                        >
                          <KeyboardDoubleArrowLeftIcon
                            style={{
                              width: "20px",
                              height: "20px",
                            }}
                          />
                          Back
                        </h3>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </React.Fragment>
  );
};

export default contact;
