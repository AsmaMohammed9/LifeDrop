
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../app/api";

// Admin Login
export const loginUser = createAsyncThunk(
  "auth/login",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/login", data);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        error.message ||
        "Unable to connect to the server."
      );
    }
  }
);

// Initial State: Always start with Login
const initialState = {
  token: null,
  user: null,
  loading: false,
  error: null
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    // Logout Admin
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.loading = false;
      state.error = null;

      localStorage.removeItem("lifedrop_token");
      localStorage.removeItem("lifedrop_user");
    },

    // Clear Login Error
    clearAuthError: (state) => {
      state.error = null;
    }
  },

  extraReducers: (builder) => {
    builder

      // Login Loading
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // Login Successful
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        if (action.payload.user?.role !== "admin") {
          state.token = null;
          state.user = null;
          state.error = "Only administrators can access this system.";

          localStorage.removeItem("lifedrop_token");
          localStorage.removeItem("lifedrop_user");
          return;
        }

        state.token = action.payload.token;
        state.user = action.payload.user;

        localStorage.setItem(
          "lifedrop_token",
          action.payload.token
        );

        localStorage.setItem(
          "lifedrop_user",
          JSON.stringify(action.payload.user)
        );
      })

      // Login Failed
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          action.error.message ||
          "Authentication failed.";
      });
  }
});

export const { logout, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
