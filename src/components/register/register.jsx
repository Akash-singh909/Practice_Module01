import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { API_BASE_URL as API_BASE } from "../../config/api";
import { useNavigate } from "react-router-dom";

const Notification = ({ message, type, onClose }) => (
  <motion.div
    initial={{ opacity: 0, y: -50, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -50, scale: 0.9 }}
    className={`fixed top-10 right-4 z-50 flex items-center gap-3 px-6 py-4 border-2 shadow-[8px_8px_0_#000000] ${
      type === "success"
        ? "bg-[#0b0b1e] border-[#a9e93f] text-[#a9e93f]"
        : "bg-[#0b0b1e] border-red-500 text-red-500"
    }`}
  >
    <span className="font-['Outfit'] text-xl tracking-wide uppercase">
      {message}
    </span>
    <button
      onClick={onClose}
      className="p-1 hover:bg-white/10 transition-colors"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  </motion.div>
);

const SuccessView = ({ onHome }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex flex-col items-center justify-center text-center p-8"
  >
    <div className="w-24 h-24 bg-[#a9e93f] flex items-center justify-center mb-6 shadow-[8px_8px_0_white] border-4 border-black">
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="black"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    </div>
    <h2 className="text-3xl font-bold font-['Outfit'] text-white mb-4 leading-normal">
      Registration Successful!
    </h2>
    <p className="text-[#a9e93f] font-['Outfit'] text-2xl mb-8 max-w-md">
      Your team has been registered successfully. Get ready to hack!
    </p>
    <button
      onClick={onHome}
      className="px-8 py-3 bg-[#5c6eea] text-white font-['Outfit'] text-xs hover:bg-[#4a5bc4] border-2 border-white shadow-[4px_4px_0_white] transition-all active:translate-y-1 active:shadow-none"
    >
      Back to Home
    </button>
  </motion.div>
);

const InputField = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
}) => (
  <div className="flex flex-col gap-2 mb-4">
    <label className="text-white text-lg font-['Outfit'] tracking-widest ml-1 uppercase">
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full bg-[#1a1a1a] border-2 ${
        error
          ? "border-red-500 shadow-[4px_4px_0_#ef4444]"
          : "border-[#5c6eea] shadow-[4px_4px_0_#5c6eea]"
      } rounded-none px-4 py-3 text-white font-['Outfit'] text-xl placeholder-white/30 focus:outline-none focus:border-[#ce4df0] focus:shadow-[4px_4px_0_#ce4df0] transition-all duration-200`}
    />
    {error && (
      <span className="text-red-400 font-['Outfit'] text-sm ml-1 mt-1">
        * {error}
      </span>
    )}
  </div>
);

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(0);
  const [notification, setNotification] = useState(null); // { message, type }
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    teamName: "",
    leaderName: "",
    leaderPhone: "",
    leaderEmail: "",

    member2Name: "",
    member2Phone: "",
    member2Email: "",

    member3Name: "",
    member3Phone: "",
    member3Email: "",

    member4Name: "",
    member4Phone: "",
    member4Email: "",

    collegeName: "",
    captchaInput: "",
  });

  const [errors, setErrors] = useState({});
  const [captcha, setCaptcha] = useState({ q: "", a: 0 });
  const [registrationStatus, setRegistrationStatus] = useState({
    loading: true,
    open: false,
    message: "Checking registration availability...",
  });

  useEffect(() => {
    generateCaptcha();
    let cancelled = false;
    fetch(`${API_BASE}/team/registration-status`, { cache: "no-store" })
      .then((res) => res.json())
      .then((result) => {
        if (cancelled) return;
        const status = result?.data;
        setRegistrationStatus({
          loading: false,
          open: Boolean(result?.success && status?.open),
          message:
            status?.message || "Team registration is currently unavailable.",
        });
      })
      .catch((error) => {
        console.error("Unable to check registration status:", error);
        if (!cancelled) {
          setRegistrationStatus({
            loading: false,
            open: false,
            message:
              "We could not verify registration availability. Please try again later.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    setCaptcha({ q: `${num1} + ${num2}`, a: num1 + num2 });
  };

  const validateRegex = (name, value) => {
    if (name.includes("Email")) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? ""
        : "Invalid email address";
    }
    if (name.includes("Phone")) {
      return /^\d{10}$/.test(value) ? "" : "Phone must be 10 digits";
    }
    if (
      name.includes("Name") ||
      name === "teamName" ||
      name === "collegeName"
    ) {
      return value.trim().length > 0 ? "" : "This field is required";
    }
    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    const error = validateRegex(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const validateStep = (currentStep) => {
    let isValid = true;
    let newErrors = {};

    const fieldsToValidate = [];
    if (currentStep === 1) {
      fieldsToValidate.push(
        "teamName",
        "leaderName",
        "leaderPhone",
        "leaderEmail",
      );
    } else if (currentStep === 2) {
      fieldsToValidate.push(
        "member2Name",
        "member2Phone",
        "member2Email",
        "member3Name",
        "member3Phone",
        "member3Email",
        "member4Name",
        "member4Phone",
        "member4Email",
      );
    } else if (currentStep === 3) {
      fieldsToValidate.push("collegeName");
      if (parseInt(formData.captchaInput) !== captcha.a) {
        newErrors.captchaInput = "Incorrect captcha answer";
        isValid = false;
        setNotification({
          message: "Incorrect Captcha! Please try again.",
          type: "error",
        });
      }
    }

    fieldsToValidate.forEach((field) => {
      const error = validateRegex(field, formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    if (!isValid && !newErrors.captchaInput) {
      setNotification({
        message: "Please fix errors before proceeding.",
        type: "error",
      });
    }

    setErrors((prev) => ({ ...prev, ...newErrors }));
    return isValid;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setDirection(1);
      setStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    setDirection(-1);
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!registrationStatus.open) {
      setNotification({
        message: registrationStatus.message || "Registration is closed.",
        type: "error",
      });
      return;
    }
    if (validateStep(3)) {
      try {
        const payload = {
          team_name: formData.teamName,
          leader: {
            name: formData.leaderName,
            phone: formData.leaderPhone,
            email: formData.leaderEmail,
          },
          member2: {
            name: formData.member2Name,
            phone: formData.member2Phone,
            email: formData.member2Email,
          },
          member3: {
            name: formData.member3Name,
            phone: formData.member3Phone,
            email: formData.member3Email,
          },
          member4: {
            name: formData.member4Name,
            phone: formData.member4Phone,
            email: formData.member4Email,
          },
          college_name: formData.collegeName,
        };

        const response = await fetch(`${API_BASE}/team/create`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setIsSuccess(true);
          setNotification({
            message: "Registration Successful!",
            type: "success",
          });
        } else {
          setNotification({
            message: data.message || "Registration Failed",
            type: "error",
          });
        }
      } catch (error) {
        console.error("Registration error:", error);
        setNotification({
          message: "Network Error. Please try again.",
          type: "error",
        });
      }
    } else {
      console.log("Validation failed");
    }
  };

  const variants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#030402] relative overflow-hidden py-20 px-4">
      {/* Background Image with Overlay - Matches Hero Style */}
      {/* Background Image with Overlay - Optimized */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: 'url("/images/background.webp")',
          backgroundPosition: "top center",
          backgroundRepeat: "repeat-y",
          backgroundSize: "100% auto",
          opacity: 0.3,
          willChange: "transform", // Hint for GPU acceleration
          backfaceVisibility: "hidden", // Prevent flickering
        }}
      />

      {/* Decorative Pixel GIFs - Hidden on Mobile */}
      <img
        src="/gifs/owl.gif"
        alt="Pixel Owl"
        className="hidden md:block absolute md:top-10 md:right-10 md:w-40 z-20 pointer-events-none image-pixelated scale-x-[-1]"
      />
      <img
        src="/gifs/rabbit.gif"
        alt="Pixel Rabbit"
        className="hidden md:block absolute md:bottom-10 md:left-10 md:w-40 z-20 pointer-events-none image-pixelated"
      />

      <AnimatePresence>
        {notification && (
          <Notification
            message={notification.message}
            type={notification.type}
            onClose={() => setNotification(null)}
          />
        )}
      </AnimatePresence>

      <div className="w-full max-w-4xl z-10">
        <div className="mb-8 text-center relative">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 font-['Outfit'] leading-normal py-4">
            Team Registration
          </h1>
          {!isSuccess && (
            <>
              <p className="text-[#a9e93f] font-['Outfit'] text-2xl tracking-wider">
                Step {step} of 3
              </p>
              <div className="w-64 h-4 bg-[#0b0b1e] border-2 border-white mx-auto mt-4 relative">
                <motion.div
                  className="h-full bg-[#ce4df0]"
                  initial={{ width: "33%" }}
                  animate={{ width: `${(step / 3) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </>
          )}
        </div>

        <motion.div
          className="bg-[#0b0b1e] border-4 border-white p-8 md:p-12 shadow-[8px_8px_0_#5c6eea] relative overflow-hidden"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, type: "spring" }}
        >
          {isSuccess ? (
            <SuccessView onHome={() => navigate("/")} />
          ) : registrationStatus.loading ? (
            <div className="text-center py-12 text-white font-['Outfit'] text-xl">
              Checking registration availability...
            </div>
          ) : !registrationStatus.open ? (
            <div className="text-center py-12">
              <h2 className="text-3xl font-bold text-red-400 font-['Outfit'] mb-4">
                Registration Closed
              </h2>
              <p className="text-white/80 font-['Outfit'] text-xl mb-8">
                {registrationStatus.message}
              </p>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="px-8 py-3 bg-[#5c6eea] text-white font-['Outfit'] border-2 border-white shadow-[4px_4px_0_white]"
              >
                Back to Home
              </button>
            </div>
          ) : (
            <>
              <AnimatePresence custom={direction} mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.2 },
                    }}
                  >
                    <h2 className="text-2xl font-['Outfit'] text-[#a9e93f] mb-8 leading-relaxed">
                      Team Leader Details
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-['Outfit'] text-xl">
                      <InputField
                        label="Team Name"
                        name="teamName"
                        value={formData.teamName}
                        onChange={handleChange}
                        error={errors.teamName}
                        placeholder="Enter your team name"
                      />
                      <InputField
                        label="Leader Name"
                        name="leaderName"
                        value={formData.leaderName}
                        onChange={handleChange}
                        error={errors.leaderName}
                        placeholder="Enter leader's full name"
                      />
                      <InputField
                        label="Leader Phone"
                        name="leaderPhone"
                        value={formData.leaderPhone}
                        onChange={handleChange}
                        error={errors.leaderPhone}
                        placeholder="10-digit mobile number"
                      />
                      <InputField
                        label="Leader Email"
                        name="leaderEmail"
                        value={formData.leaderEmail}
                        onChange={handleChange}
                        error={errors.leaderEmail}
                        placeholder="Enter email address"
                      />
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.2 },
                    }}
                  >
                    <h2 className="text-2xl font-['Outfit'] text-[#5c6eea] mb-8 leading-relaxed">
                      Team Members Details
                    </h2>
                    <div className="space-y-8 h-[60vh] overflow-y-auto pr-2 custom-scrollbar font-['Outfit'] text-xl">
                      {/* Member 2 */}
                      <div className="bg-[#030402] p-4 border-2 border-[#ce4df0] shadow-[4px_4px_0_#ce4df0]">
                        <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-widest">
                          Member 2
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <InputField
                            label="Name"
                            name="member2Name"
                            value={formData.member2Name}
                            onChange={handleChange}
                            error={errors.member2Name}
                            placeholder="Name"
                          />
                          <InputField
                            label="Phone"
                            name="member2Phone"
                            value={formData.member2Phone}
                            onChange={handleChange}
                            error={errors.member2Phone}
                            placeholder="Phone"
                          />
                          <InputField
                            label="Email"
                            name="member2Email"
                            value={formData.member2Email}
                            onChange={handleChange}
                            error={errors.member2Email}
                            placeholder="Email"
                          />
                        </div>
                      </div>
                      {/* Member 3 */}
                      <div className="bg-[#030402] p-4 border-2 border-[#a9e93f] shadow-[4px_4px_0_#a9e93f]">
                        <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-widest">
                          Member 3
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <InputField
                            label="Name"
                            name="member3Name"
                            value={formData.member3Name}
                            onChange={handleChange}
                            error={errors.member3Name}
                            placeholder="Name"
                          />
                          <InputField
                            label="Phone"
                            name="member3Phone"
                            value={formData.member3Phone}
                            onChange={handleChange}
                            error={errors.member3Phone}
                            placeholder="Phone"
                          />
                          <InputField
                            label="Email"
                            name="member3Email"
                            value={formData.member3Email}
                            onChange={handleChange}
                            error={errors.member3Email}
                            placeholder="Email"
                          />
                        </div>
                      </div>
                      {/* Member 4 */}
                      <div className="bg-[#030402] p-4 border-2 border-[#5c6eea] shadow-[4px_4px_0_#5c6eea]">
                        <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-widest">
                          Member 4
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <InputField
                            label="Name"
                            name="member4Name"
                            value={formData.member4Name}
                            onChange={handleChange}
                            error={errors.member4Name}
                            placeholder="Name"
                          />
                          <InputField
                            label="Phone"
                            name="member4Phone"
                            value={formData.member4Phone}
                            onChange={handleChange}
                            error={errors.member4Phone}
                            placeholder="Phone"
                          />
                          <InputField
                            label="Email"
                            name="member4Email"
                            value={formData.member4Email}
                            onChange={handleChange}
                            error={errors.member4Email}
                            placeholder="Email"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.2 },
                    }}
                  >
                    <h2 className="text-2xl font-['Press_Start_2P'] text-[#ce4df0] mb-8 leading-relaxed">
                      Final Confirmation
                    </h2>
                    <div className="space-y-6 font-['Outfit'] text-xl">
                      <InputField
                        label="College Name"
                        name="collegeName"
                        value={formData.collegeName}
                        onChange={handleChange}
                        error={errors.collegeName}
                        placeholder="Enter your college name"
                      />

                      <div className="p-6 bg-[#030402] border-2 border-white shadow-[4px_4px_0_white] flex flex-col items-center justify-center gap-4">
                        <label className="text-white text-xl uppercase">
                          Human Verification
                        </label>
                        <div className="text-3xl font-bold text-[#a9e93f] tracking-widest bg-black/50 px-6 py-2 border border-[#a9e93f]">
                          {captcha.q} = ?
                        </div>
                        <input
                          type="number"
                          name="captchaInput"
                          value={formData.captchaInput}
                          onChange={handleChange}
                          placeholder="Result"
                          className="w-32 bg-[#1a1a1a] border-2 border-[#5c6eea] px-4 py-2 text-white text-center focus:outline-none focus:border-[#ce4df0] shadow-[4px_4px_0_#5c6eea]"
                        />
                        {errors.captchaInput && (
                          <span className="text-red-400 text-sm">
                            {errors.captchaInput}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-8 flex justify-between font-['Press_Start_2P'] text-xs">
                {step > 1 && (
                  <button
                    onClick={prevStep}
                    className="px-6 py-4 bg-[#030402] border-2 border-white text-white hover:bg-white hover:text-black transition-all shadow-[4px_4px_0_white] active:translate-y-1 active:shadow-none"
                  >
                    Back
                  </button>
                )}
                {step < 3 ? (
                  <button
                    onClick={nextStep}
                    className="ml-auto px-8 py-4 bg-[#5c6eea] border-2 border-white text-white hover:bg-[#4a5bc4] shadow-[4px_4px_0_white] transition-all active:translate-y-1 active:shadow-none"
                  >
                    Next Step
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    className="ml-auto px-8 py-4 bg-[#a9e93f] border-2 border-white text-black hover:bg-[#98d82e] shadow-[4px_4px_0_white] transition-all active:translate-y-1 active:shadow-none"
                  >
                    Submit Registration
                  </button>
                )}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
