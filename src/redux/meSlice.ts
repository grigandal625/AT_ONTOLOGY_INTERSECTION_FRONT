import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface MeState {
  token: string | null;
}

function readToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return (
    window.sessionStorage.getItem("auth_token") ??
    window.localStorage.getItem("auth_token")
  );
}

const initialState: MeState = {
  token: readToken(),
};

const meSlice = createSlice({
  name: "me",
  initialState,
  reducers: {
    setToken(state, action: PayloadAction<string | null>) {
      state.token = action.payload;
    },
    clearToken(state) {
      state.token = null;
    },
  },
});

export const { setToken, clearToken } = meSlice.actions;
export default meSlice.reducer;
