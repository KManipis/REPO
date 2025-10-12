import React, { useState, useEffect } from "react";
import { FaTrash, FaBell } from "react-icons/fa";
import "./Notification.css";
import NotifBell from "./assets/NotifBell.png";
import UserPic from "./assets/UserPic.jpg";
import { useNotifications } from "./NotificationContext"; 
import { auth, db } from "./Firebase";
import { doc, getDoc } from "firebase/firestore";

function Notification() {
  const { notifications, markAsRead, deleteNotif, markAllRead, unreadCount } =
    useNotifications();

  const [selectedNotif, setSelectedNotif] = useState(null);
  const [userData, setUserData] = useState({ fullName: "User", photo: UserPic });

  // Fetch logged-in user data
  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            setUserData({
              fullName: userDoc.data().fullName || user.displayName || "User",
              photo: userDoc.data().photo || user.photoURL || UserPic,
            });
          } else {
            setUserData({
              fullName: user.displayName || "User",
              photo: user.photoURL || UserPic,
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      }
    };
    fetchUser();
  }, []);

  const handleCardClick = (notif) => {
    setSelectedNotif(notif);
    markAsRead(notif.id); 
  };

  const handleClosePopup = () => {
    setSelectedNotif(null);
  };

  return (
    <div className="notification-page">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>NOTIFICATIONS</h1>
        </div>
        <div className="header-right">
          <div className="notification-bell">
            <FaBell size={20} className="bell-icon" />
            {unreadCount > 0 && <span className="bell-dot"></span>}
          </div>
          <div className="user-info">
            <img src={userData.photo} alt="User" />
            <span>{userData.fullName}</span>
          </div>
        </div>
      </div>

      <div className="notification-container">
        {notifications.length > 0 && (
          <div className="mark-all-container">
            <span className="mark-all-text" onClick={markAllRead}>
              Mark all as read
            </span>
          </div>
        )}

        {notifications.length === 0 ? (
          <div className="empty-state">
            <img src={NotifBell} alt="Notification Bell" />
            <p>Zzz... You’re all caught up</p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`notification-card ${n.unread ? "unread" : "read"}`}
                onClick={() => handleCardClick(n)}
              >
                {n.unread && <span className="dot"></span>}
                <span className="text">{n.text}</span>
                <span className="time">{n.time}</span>
                <FaTrash
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotif(n.id); 
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {selectedNotif && (
          <div className="popup-overlay">
            <div className="popup-card">
              <h3>{selectedNotif.text}</h3>
              <p>{selectedNotif.time}</p>
              <button className="close-btn" onClick={handleClosePopup}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Notification;
