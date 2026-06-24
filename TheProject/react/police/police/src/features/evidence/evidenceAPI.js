 // evidenceApi.js
import { baseApi } from "../../app/api/baseApi";

export const evidenceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    
    addEvidence: builder.mutation({
      query: (newEvidence) => ({
        url: "/evidence/add",
        method: "POST",
        body: newEvidence,
        // מגדיר ל-RTK Query לקרוא את התגובה כטקסט ולא כ-JSON
        responseHandler: (response) => response.text(), 
      }),
      // גורם לריענון אוטומטי של רשימת האירועים
      invalidatesTags: ["Incident"], 
    }),

    getEvidenceByIncident: builder.query({
      query: (incidentId) => `/evidence/incident/${incidentId}`,
      providesTags: (result, error, incidentId) => [{ type: "Incident", id: incidentId }],
    }),
  }),
});

export const { 
  useAddEvidenceMutation, 
  useGetEvidenceByIncidentQuery 
} = evidenceApi;