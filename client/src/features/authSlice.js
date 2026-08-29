import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: localStorage.getItem("token") || null,
  userId: localStorage.getItem("userId") || null,
  role: localStorage.getItem("role") || null,

  isAuthenticated: !!localStorage.getItem("token"),
};
const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    login: (state, action) => {
      state.token = action.payload.token;
      state.role = action.payload.role;
      state.userId = action.payload.userId;
      state.communityId = action.payload.communityId;
      state.isAuthenticated = true;

      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("userId", action.payload.userId);
      localStorage.setItem("role", action.payload.role);
      localStorage.setItem("communityId", action.payload.communityId);
    },
    logout: (state) => {
      state.token = null;
      state.role = null;
      state.userId = null;
      state.communityId = null;
      state.isAuthenticated = false;

      localStorage.clear();
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
