 import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api/baseApi";
import authReducer from "../features/auth/authSlice";
import officersReducer from "../features/officers/officersSlice";
import incidentsReducer from "../features/incidents/incidentsSlice";
import patrolCarsReducer from "../features/patrolCars/patrolCarsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    officers: officersReducer,
    incidents: incidentsReducer,
    patrolCars: patrolCarsReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // מונע שגיאות מעצבנות עם תאריכים ואובייקטים מורכבים
    }).concat(baseApi.middleware),
});