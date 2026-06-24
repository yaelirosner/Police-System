import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  evidences: [
    { id: 1, incidentId: 1, description: "תמונה מהזירה", mediaUrl: "https://example.com/image1.jpg" },
    { id: 2, incidentId: 2, description: "דוח עדות", mediaUrl: "" },
    { id: 3, incidentId: 2, description: "קלטת ממצלמה", mediaUrl: "https://example.com/video1.mp4" },
  ],
};

const evidenceSlice = createSlice({
  name: "evidence",
  initialState,
  reducers: {
    setEvidences(state, action) {
      state.evidences = action.payload;
    },
    addEvidence(state, action) {
      state.evidences.push(action.payload);
    },
  },
});

export const { setEvidences, addEvidence } = evidenceSlice.actions;
export default evidenceSlice.reducer;
