import { useState, useEffect } from "react";
import { useNotifications } from "./NotificationContext";
import "./SettingsPage.css";
import { updatePassword } from "firebase/auth";
import userPic from "./assets/UserPic.jpg";
import { FaBell, FaEye, FaEyeSlash } from "react-icons/fa";
import { auth, db } from "./Firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import bcrypt from "bcryptjs";
import toast, { Toaster } from "react-hot-toast";

export default function SettingsPage({ setActivePage }) {
  const [profileImage, setProfileImage] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    dob: "",
    language: "English",
    country: "Philippines",
  });

  const { unreadCount } = useNotifications();

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setFormData({
              name: data.fullName || "",
              email: data.email || user.email || "",
              password: "",
              dob: data.dateOfBirth || "",
              language: data.language || "English",
              country: data.country || "Philippines",
            });
            setProfileImage(data.photo || null);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          toast.error("Failed to fetch user data");
        }
      }
    };
    fetchUserData();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setProfileImage(base64);
    }
  };

  const handleRemoveImage = () => setProfileImage(null);
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;

    if (!user) {
      toast.error("You must be logged in to save changes.");
      return;
    }

    try {
      const userRef = doc(db, "users", user.uid);
      await setDoc(
        userRef,
        {
          fullName: formData.name,
          dateOfBirth: formData.dob,
          language: formData.language,
          country: formData.country,
          photo: profileImage || null,
          updatedAt: new Date(),
        },
        { merge: true }
      );

      if (formData.password && formData.password.length >= 6) {
        const hashedPassword = await bcrypt.hash(formData.password, 10);
        await setDoc(userRef, { hashedPassword }, { merge: true });
        await updatePassword(user, formData.password);
        toast.success("Password updated successfully!");
      }

      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      if (error.code === "auth/requires-recent-login") {
        toast.error("Please re-login before updating your password.");
      } else {
        toast.error("Failed to save profile changes.");
      }
    }
  };

  return (
    <div className="settings-container">
      <Toaster position="top-right" reverseOrder={false} />
      <div className="settings-header">
        <div className="header-left">
          <h1>SETTINGS</h1>
        </div>
        <div className="header-right">
          <div
            className="notification-bell"
            onClick={() => setActivePage("notification")}
          >
            <FaBell size={20} className="bell-icon" />
            {unreadCount > 0 && <span className="bell-dot"></span>}
          </div>

          <div className="user-info">
            <img src={profileImage || userPic} alt="User" />
            <span>{formData.name || "User Name"}</span>
          </div>
        </div>
      </div>

      <div className="settings-card">
        <h2>Edit Profile</h2>
        <p className="subtitle">
          Manage personal information and account details
        </p>

        <div className="profile-section">
          <img
            src={profileImage || userPic}
            alt="Profile"
            className="profile-img"
          />
          <div className="profile-buttons">
            <label className="btn secondary">
              Upload New
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageUpload}
              />
            </label>
            <button className="btn secondary" onClick={handleRemoveImage}>
              Remove
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input type="email" name="email" value={formData.email} disabled />
          </div>

          <div className="form-group password-group">
            <label>New Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter new password (min 6 chars)"
                value={formData.password}
                onChange={handleChange}
              />
              <span
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label>Date of Birth</label>
            <input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Language</label>
            <select
              name="language"
              value={formData.language}
              onChange={handleChange}
            >
              <option>English</option>
              <option>Tagalog</option>
              <option>Spanish</option>
            </select>
          </div>

          <div className="form-group">
            <label>Country</label>
            <select
              name="country"
              value={formData.country}
              onChange={handleChange}
            >
              <option>Philippines</option>
              <option>USA</option>
              <option>UK</option>
            </select>
          </div>
        </form>

        <div className="buttons">
          <button type="button" className="btn cancel">
            Cancel
          </button>
          <button type="submit" className="btn primary" onClick={handleSave}>
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
}
