import "./Signup.css";
import Background from "./assets/Background.jpg";
import A2Zlogo from "./assets/A2Zlogo.jpeg";

import React, { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { auth, provider } from "./Firebase";
import { signInWithPopup, fetchSignInMethodsForEmail } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";
import toast, { Toaster } from "react-hot-toast";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!fullName) newErrors.fullName = "Full name is required";
    if (!email) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    else if (password.length > 100)
      newErrors.password = "Use 100 characters or fewer for your password";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      // Check if email already exists in Firebase Auth
      const methods = await fetchSignInMethodsForEmail(auth, email);
      if (methods.length > 0) {
        toast.error("Email already exists. Please log in instead.");
        return; // stop signup process — don’t send OTP
      }

      // Generate OTP (only if email is new)
      const otp = Math.floor(100000 + Math.random() * 900000);
      const expiry = new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString();

      // Send OTP via EmailJS
      const templateParams = { email, passcode: otp, time: expiry, fullName };
      await emailjs.send(
        "service_1buovbv",
        "template_vu0q0cd",
        templateParams,
        "OdmA_keWK8R1TwsCD"
      );

      // Save pending signup locally (for OTP verification later)
      localStorage.setItem(
        "pendingSignup",
        JSON.stringify({ fullName, email, password, otp })
      );

      // Notify and redirect to Verify OTP
      toast.success("OTP sent to your email. Please verify to continue.");
      setTimeout(() => navigate("/verify-otp"), 800);
    } catch (error) {
      console.error("Signup error:", error);
      if (error.code === "auth/invalid-email") {
        toast.error("Invalid email format.");
      } else {
        toast.error(error.message || "Failed to send OTP. Please try again.");
      }
    }
  };

  const handleGoogleSignup = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      toast.success("Signed up with Google successfully!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Google signup error:", error);
      toast.error("Google signup failed. Check console for details.");
    }
  };

  return (
    <div className="signup-back" style={{ backgroundImage: `url(${Background})` }}>
      <Toaster position="top-center" reverseOrder={false} />
      <div className="signup-box">
        <div className="signup-left-panel">
          <img src={A2Zlogo} alt="Logo" className="signup-logo-left" />
          <h2 className="signup-welcome">
            Welcome to SignA2Z: Live ASL Translation & Learning
          </h2>
          <p className="signup-info">
            Bridging the gap between the Deaf and hearing through real-time ASL translation.
          </p>
        </div>

        <div className="signup-right-panel">
          <img src={A2Zlogo} alt="Logo" className="signup-logo-top" />
          <h2 className="signup-title">Register</h2>
          <p className="signup-text">Fill in your details to create an account.</p>

          <form className="signup-form" onSubmit={handleSubmit}>
            <button
              type="button"
              className="signup-google"
              onClick={handleGoogleSignup}
            >
              <FcGoogle size={20} style={{ marginRight: "8px" }} /> Sign up with Google
            </button>

            <div className="signup-divider">━━━━━━━ or ━━━━━━━</div>

            <label className="signup-label">Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              className={`signup-input ${errors.fullName ? "error" : ""}`}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            {errors.fullName && <p className="error-text">{errors.fullName}</p>}

            <label className="signup-label">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              className={`signup-input ${errors.email ? "error" : ""}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <p className="error-text">{errors.email}</p>}

            <label className="signup-label">Password</label>
            <div className="signup-password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className={`signup-input ${errors.password ? "error" : ""}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <span
                className="signup-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
            {errors.password && <p className="error-text">{errors.password}</p>}

            <button type="submit" className="signup-btn">Sign Up</button>
          </form>

          <p className="signup-login-text">
            <a href="/login" className="signup-login-link">Login</a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
