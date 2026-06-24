import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  officers: [], // מתחילים ריק, הנתונים יגיעו מה-API
  selectedOfficer: null, // השוטר שנבחר לצפייה כרגע
};

const officersSlice = createSlice({
  name: "officers",
  initialState,
  reducers: {
    // עדכון כל רשימת השוטרים (יקרה אחרי קריאת ה-API)
    setOfficers(state, action) {
      state.officers = action.payload;
    },
    
    // בחירת שוטר ספציפי מהרשימה
    setSelectedOfficer(state, action) {
      state.selectedOfficer = action.payload;
    },

    // עדכון מקומי של סטטוס משמרת (כדי שה-UI יגיב מיד)
    toggleOnShiftLocally(state, action) {
      const { badgeNumber, isOnShift } = action.payload;
      const officer = state.officers.find((o) => o.badgeNumber === badgeNumber);
      if (officer) {
        officer.isOnShift = isOnShift;
      }
    },
  },
});

export const { setOfficers, setSelectedOfficer, toggleOnShiftLocally } = officersSlice.actions;
export default officersSlice.reducer;