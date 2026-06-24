 // src/app/api/baseApi.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:8080',
    prepareHeaders: (headers, { getState }) => {
      // 1. שליפת הטוקן בצורה גמישה ומאובטחת (מתוך הסטייט של רידאקס או לוקאל סטורג')
      const state = getState();
      const token = state.auth?.token || 
                    state.auth?.user?.token || 
                    localStorage.getItem('token') || 
                    JSON.parse(localStorage.getItem('user'))?.token;

      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      // 2. 💡 התיקון הקריטי: שמים Content-Type רק אם לא הוגדר אחד אחר ספציפית בבקשה
      // זה מאפשר לשרת לקבל טקסטים נקיים (text/plain) ובהמשך גם קבצים (multipart/form-data)
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }

      return headers;
    },
  }),
  // הגדרת תגים לרענון אוטומטי בזמן אמת של המערכת
  tagTypes: ['PatrolCar', 'Incident', 'Evidence'], 
  endpoints: () => ({}),
});