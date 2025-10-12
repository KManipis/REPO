import "./Login.css";
import { auth, provider, db } from "./Firebase";
import { signInWithPopup, signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs } from "firebase/firestore";
import bcrypt from "bcryptjs";
import A2Zlogo from "./assets/A2Zlogo.jpeg";
import React, { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast"; 

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!email) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Please enter a valid email";

    if (!password) newErrors.password = "Password is required";
    else if (password.length > 20) newErrors.password = "Use 20 characters or fewer for your password";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Email + password login
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const user = result.user;

      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Firebase Auth login error:", error.message);

      try {
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("email", "==", email));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          const isMatch = await bcrypt.compare(password, userData.hashedPassword || "");
          if (isMatch) {
            toast.success("Login successful!");
            navigate("/dashboard");
            return;
          }
        }

        toast.error("Incorrect email or password.");
      } catch (err) {
        console.error("Fallback login error:", err);
        toast.error("Login failed. Please check your credentials.");
      }
    }
  };

  // Google login
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userRef);

      if (!userDoc.exists()) {
        await setDoc(userRef, {
          fullName: user.displayName || "",
          email: user.email,
          photo: user.photoURL || "",
          createdAt: serverTimestamp(),
          country: "",
          dateOfBirth: "",
          language: "",
        });
      }

      toast.success("Logged in with Google!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Google login error:", error);
      toast.error("Google login failed. Check console for details.");
    }
  };

  return (
    <div className="back-page">
      <div className="login-container">
        <div className="login-left">
          <img src={A2Zlogo} alt="A2Z Logo" className="login-logo" />
          <h2 className="login-heading">
            Welcome to SignA2Z: Live ASL Translation & Learning
          </h2>
          <p className="login-subtext">
            Bridging the gap between the Deaf and hearing through real-time ASL translation.
          </p>
        </div>

        <div className="login-right">
          <img src={A2Zlogo} alt="A2Z Logo" className="login-logo-2" />
          <h2 className="login-title">Login</h2>
          <p className="login-description">Please login to continue.</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <label className="login-label">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              className={`login-input ${errors.email ? "error" : ""}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <p className="error-text">{errors.email}</p>}

            <label className="login-label">Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className={`login-input ${errors.password ? "error" : ""}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                maxLength={100}
              />
              <span
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
            {errors.password && <p className="error-text">{errors.password}</p>}

            <button type="submit" className="login-btn">Sign In</button>

            <div className="login-divider">━━━━━━━ or ━━━━━━━</div>

            <button
              type="button"
              className="login-google-btn"
              onClick={handleGoogleLogin}
            >
              <FcGoogle size={20} style={{ marginRight: "8px" }} />
              Sign in with Google
            </button>
          </form>

          <p className="login-signup-text">
            <a href="/signup" className="login-signup-link">Sign Up</a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
