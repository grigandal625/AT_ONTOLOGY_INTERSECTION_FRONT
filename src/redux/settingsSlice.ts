import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { ModelSettings } from "../types/api";

interface SettingsState {
  items: ModelSettings[];
  loading: boolean;
  error: string | null;
}

const initialState: SettingsState = {
  items: [],
  loading: false,
  error: null,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setItems(state, action: PayloadAction<ModelSettings[]>) {
      state.items = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const { setItems, setLoading, setError } = settingsSlice.actions;
export default settingsSlice.reducer;
