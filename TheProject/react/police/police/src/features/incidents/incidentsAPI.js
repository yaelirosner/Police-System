 import { baseApi } from '../../app/api/baseApi';

export const incidentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // קריאת כל האירועים
    getIncidents: builder.query({
      query: () => '/incidents/all',
      providesTags: ['Incident'], 
    }),
    
    // עדכון סטטוס אירוע קיים
    updateIncidentStatus: builder.mutation({
      query: ({ createdAt, status }) => ({
        url: `/incidents/status/by-date?date=${encodeURIComponent(createdAt)}&status=${status}`, 
        method: 'PUT',
        responseHandler: (response) => response.text(),
      }),
      invalidatesTags: ['Incident'], 
    }),

    // 🔥 הוספה חדשה: הפעלת מנגנון השיבוץ האוטומטי בשרת
    dispatchPending: builder.mutation({
      query: () => ({
        url: '/incidents/dispatch-pending',
        method: 'POST',
      }),
      invalidatesTags: ['Incident', 'PatrolCar'], 
    }),

    // קריאת הניידות
    getPatrolCars: builder.query({
      query: () => '/patrol-cars/all',
      providesTags: ['PatrolCar'],
    }),

    // גרפים וסטטיסטיקות
    getStatsByType: builder.query({
      query: () => '/incidents/stats/by-type',
      providesTags: ['Incident'],
    }),

    getModelAccuracy: builder.query({
      query: () => '/incidents/stats/accuracy',
    }),

    createIncident: builder.mutation({
      query: (newIncident) => ({
        url: '/incidents/add',
        method: 'POST',
        body: newIncident,
        responseHandler: (response) => response.text(),
      }),
      invalidatesTags: ['Incident', 'PatrolCar'],
    }),
  }),
});

export const { 
  useGetIncidentsQuery, 
  useUpdateIncidentStatusMutation, 
  useDispatchPendingMutation, // הוספנו את ה-Hook החדש
  useGetPatrolCarsQuery, 
  useGetStatsByTypeQuery,
  useGetModelAccuracyQuery,
  useCreateIncidentMutation 
} = incidentsApi;