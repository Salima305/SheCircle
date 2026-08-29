import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Flower2, ChevronDown, User, Settings, LogOut } from "lucide-react";
import { logout } from "../features/authSlice";
import socket from "../sockets";
import axios from "axios";

function Navbar() {
  const { isAuthenticated, token } = useSelector((state) => state.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [communityName, setCommunityName] = useState("");

  const handleLogout = () => {
    setMenuOpen(false);
    dispatch(logout());
    socket.disconnect();
    navigate("/login");
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="bg-[#1F4B43] px-6 py-3 flex items-center justify-between relative">
      <Link
        to="/profile"
        className="flex items-center gap-2 text-white font-semibold"
      >
        <Flower2 className="w-5 h-5 text-[#E8A33D]" />
        SheCircle
      </Link>

      <div className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-1 text-white/80 hover:text-white"
        >
          <User className="w-4 h-4" />
          <ChevronDown className="w-3 h-3" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-44 bg-white rounded-lg shadow-lg border border-[#C9D6CD] py-1 z-10">
            <Link
              to="/profile"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm text-[#1A2421] hover:bg-[#F3F6F1]"
            >
              <User className="w-4 h-4" /> Profile
            </Link>
            <button
              className="flex items-center gap-2 px-4 py-2 text-sm text-[#1A2421]/50 cursor-not-allowed w-full text-left"
              disabled
            >
              <Settings className="w-4 h-4" /> Settings (soon)
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
