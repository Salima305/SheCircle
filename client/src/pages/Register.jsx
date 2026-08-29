import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { Users, User, Mail, Lock } from "lucide-react";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F3F6F1] px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-[#C9D6CD] p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-full bg-[#1F4B43] flex items-center justify-center mb-3">
            <Users className="w-6 h-6 text-[#E8A33D]" />
          </div>
          <h1 className="text-xl font-semibold text-[#1A2421]">
            Join SheCircle
          </h1>
          <p className="text-sm text-[#1A2421]/60 mt-1">
            Create your account to get started
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="w-4 h-4 text-[#1F4B43]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              name="name"
              placeholder="Full name"
              onChange={handleChange}
              required
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#C9D6CD] bg-[#F3F6F1]/40 text-sm text-[#1A2421] focus:outline-none focus:ring-2 focus:ring-[#1F4B43]/30 focus:border-[#1F4B43]"
            />
          </div>

          <div className="relative">
            <Mail className="w-4 h-4 text-[#1F4B43]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              name="email"
              type="email"
              placeholder="Email"
              onChange={handleChange}
              required
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#C9D6CD] bg-[#F3F6F1]/40 text-sm text-[#1A2421] focus:outline-none focus:ring-2 focus:ring-[#1F4B43]/30 focus:border-[#1F4B43]"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-[#1F4B43]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              name="password"
              type="password"
              placeholder="Password"
              onChange={handleChange}
              required
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#C9D6CD] bg-[#F3F6F1]/40 text-sm text-[#1A2421] focus:outline-none focus:ring-2 focus:ring-[#1F4B43]/30 focus:border-[#1F4B43]"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-[#1F4B43]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm password"
              onChange={handleChange}
              required
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#C9D6CD] bg-[#F3F6F1]/40 text-sm text-[#1A2421] focus:outline-none focus:ring-2 focus:ring-[#1F4B43]/30 focus:border-[#1F4B43]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#1F4B43] hover:bg-[#173a34] text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            Register
          </button>
        </form>

        <p className="text-center text-sm text-[#1A2421]/60 mt-6">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-[#1F4B43] font-medium hover:underline"
          >
            Log in
          </a>
        </p>
      </div>
    </div>
  );
}

export default Register;
