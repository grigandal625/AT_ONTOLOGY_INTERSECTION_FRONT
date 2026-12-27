import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { OperationResult } from "../types/api";

interface OperationState {
  result: OperationResult | null;
  loading: boolean;
  error: string | null;
}

const initialState: OperationState = {
  result: null,
  loading: false,
  error: null,
};

const operationSlice = createSlice({
  name: "operation",
  initialState,
  reducers: {
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setResult(state, action: PayloadAction<OperationResult | null>) {
      state.result = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    reset() {
      return initialState;
    },
  },
});

export const { setLoading, setResult, setError, reset } = operationSlice.actions;
export default operationSlice.reducer;
