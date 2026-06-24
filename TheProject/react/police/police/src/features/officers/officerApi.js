import { baseApi } from "../../app/api/baseApi";

export const officerApi = baseApi.injectEndpoints({
  tagTypes: ["Officers"],
  endpoints: (builder) => ({
    // משיכת כולם
    getAllOfficers: builder.query({
      query: () => "/officers/all",
      providesTags: ["Officers"], 
    }),

    // הוספת שוטר (לאדמין)
    addOfficer: builder.mutation({
      query: (newOfficer) => ({
        url: "/officers/add",
        method: "POST",
        body: newOfficer,
        responseHandler: (response) => response.text(),
      }),
      invalidatesTags: ["Officers"],
    }),

    // עדכון משמרת
    updateShift: builder.mutation({
      query: ({ badgeNumber, isOnShift }) => ({
        url: `/officers/shift/${badgeNumber}`,
        method: "PUT",
        params: { isOnShift }, 
      }),
      invalidatesTags: ["Officers"], 
    }),
  }),
});

export const { 
  useGetAllOfficersQuery, 
  useAddOfficerMutation, 
  useUpdateShiftMutation 
} = officerApi;