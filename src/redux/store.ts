import { configureStore } from "@reduxjs/toolkit";
import meReducer from "./meSlice";
import operationReducer from "./operationSlice";
import settingsReducer from "./settingsSlice";

const store = configureStore({
  reducer: {
    me: meReducer,
    operation: operationReducer,
    settings: settingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
