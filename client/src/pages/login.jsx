import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { Users, Mail, Lock } from "lucide-react";
import { login } from "../features/authSlice";
import socket from "../sockets";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      dispatch(
        login({
          token: res.data.token,
          userId: res.data.data.userId,
          role: res.data.data.role,
          communityId: res.data.data.communityId,
        }),
      );

      socket.auth = {
        token: res.data.token,
      };

      socket.connect();
      navigate("/profile");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F3F6F1] px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-[#C9D6CD] p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-full bg-[#1F4B43] flex items-center justify-center mb-3">
            <Users className="w-6 h-6 text-[#E8A33D]" />
          </div>
          <h1 className="text-xl font-semibold text-[#1A2421]">Welcome back</h1>
          <p className="text-sm text-[#1A2421]/60 mt-1">
            Log in to your SheCircle account
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="w-4 h-4 text-[#1F4B43]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#C9D6CD] bg-[#F3F6F1]/40 text-sm text-[#1A2421] focus:outline-none focus:ring-2 focus:ring-[#1F4B43]/30 focus:border-[#1F4B43]"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-[#1F4B43]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#C9D6CD] bg-[#F3F6F1]/40 text-sm text-[#1A2421] focus:outline-none focus:ring-2 focus:ring-[#1F4B43]/30 focus:border-[#1F4B43]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#1F4B43] hover:bg-[#173a34] text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            Log In
          </button>
        </form>

        <p className="text-center text-sm text-[#1A2421]/60 mt-6">
          Don't have an account?{" "}
          <a
            href="/register"
            className="text-[#1F4B43] font-medium hover:underline"
          >
            Register
          </a>
        </p>
      </div>
    </div>
  );
}

export default Login;
