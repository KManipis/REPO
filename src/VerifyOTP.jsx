import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "./Firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import bcrypt from "bcryptjs";
import A2Zlogo from "./assets/A2Zlogo.jpeg";
import "./VerifyOTP.css";

function VerifyOTP() {
  const [otpInput, setOtpInput] = useState("");
  const navigate = useNavigate();

  const handleVerify = async () => {
    const pendingSignup = JSON.parse(localStorage.getItem("pendingSignup"));

    if (!pendingSignup) {
      alert("No pending signup found. Please sign up again.");
      navigate("/signup");
      return;
    }

    if (parseInt(otpInput) === pendingSignup.otp) {
      try {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          pendingSignup.email,
          pendingSignup.password
        );
        const user = userCredential.user;

        const hashedPassword = await bcrypt.hash(pendingSignup.password, 10);

        await setDoc(doc(db, "users", user.uid), {
          email: pendingSignup.email,
          hashedPassword,
          createdAt: serverTimestamp(),
        });

        localStorage.removeItem("pendingSignup");

        alert("OTP verified successfully! 🎉 You can now log in.");
        navigate("/login");
      } catch (error) {
        console.error("Signup error:", error);
        alert("Error creating account: " + error.message);
      }
    } else {
      alert("Invalid OTP. Please try again.");
    }
  };

  return (
    <div className="verify-back">
      <div className="verify-container">
        {/* Left Side */}
        <div className="verify-left">
          {/* Replace src manually */}
          <img src={A2Zlogo} alt="App Logo" className="verify-logo" />
          <h1 className="verify-heading">Verify Your Account</h1>
          <p className="verify-subtext">
            Please enter the one-time password (OTP) we sent to your email to
            complete your registration.
          </p>
        </div>

        {/* Right Side */}
        <div className="verify-right">
          <h2 className="verify-title">Enter OTP</h2>
          <p className="verify-description">
            Check your inbox for a 6-digit verification code.
          </p>

          <input
            type="text"
            placeholder="Enter your OTP"
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value)}
            className="verify-input"
          />

          <button onClick={handleVerify} className="verify-btn">
            Verify OTP
          </button>

          <p className="verify-note">
            Already Have an Account?{" "}
            <span
              className="verify-resend"
              onClick={() => navigate("/login")}
            >
              Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default VerifyOTP;
