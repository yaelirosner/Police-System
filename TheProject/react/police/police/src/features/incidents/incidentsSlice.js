import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  incidents: [
    {
      id: 1,
      type: "גניבה",
      status: "OPEN",
      priority: 3,
      location: "רחוב דיזנגוף 12, תל אביב",
      createdAt: "2026-02-18T08:00:00",
      patrolCarId: 101,
      officerIds: [1],
      evidence: [
        { id: 1, description: "תמונה מהזירה", mediaUrl: "https://example.com/image1.jpg" },
      ],
    },
    {
      id: 2,
      type: "פריצה",
      status: "IN_PROGRESS",
      priority: 5,
      location: "רחוב הרצל 45, ירושלים",
      createdAt: "2026-02-18T09:15:00",
      patrolCarId: 102,
      officerIds: [2],
      evidence: [
        { id: 2, description: "דוח עדות", mediaUrl: "" },
        { id: 3, description: "קלטת ממצלמה", mediaUrl: "https://example.com/video1.mp4" },
      ],
    },
   
  ],
};

const incidentsSlice = createSlice({
  name: "incidents",
  initialState,
  reducers: {
    setIncidents(state, action) {
      state.incidents = action.payload;
    },
    addIncident(state, action) {
      state.incidents.push(action.payload);
    },
    updateIncidentStatus(state, action) {
      const { id, status } = action.payload;
      const incident = state.incidents.find((i) => i.id === id);
      if (incident) incident.status = status;
    },
  },
});

export const { setIncidents, addIncident, updateIncidentStatus } = incidentsSlice.actions;
export default incidentsSlice.reducer;
