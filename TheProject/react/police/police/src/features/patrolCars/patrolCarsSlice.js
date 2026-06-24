import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  selectedCarId: null, // שומר רק ID של ניידת שנבחרה
  searchFilter: '',
};

const patrolCarsSlice = createSlice({
  name: "patrolCars",
  initialState,
  reducers: {
    setSelectedCar(state, action) {
      state.selectedCarId = action.payload; // כשלוחצים על ניידת במפה או בטבלה
    },
    setSearchFilter(state, action) {
      state.searchFilter = action.payload;
    },
    clearSelection(state) {
      state.selectedCarId = null;
    },
  },
});

export const { setSelectedCar, setSearchFilter, clearSelection } = patrolCarsSlice.actions;
export default patrolCarsSlice.reducer;