import { baseApi } from '../../app/api/baseApi';

export const patrolCarsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // שליפת כל הניידות - שימוש ב-providesTags לסנכרון
    getPatrolCars: builder.query({
      query: () => '/patrol-cars',
      providesTags: ['PatrolCar'],
    }),

    // הוספת ניידת
    addPatrolCar: builder.mutation({
      query: (newCar) => ({
        url: '/patrol-cars/add',
        method: 'POST',
        body: newCar,
      }),
      invalidatesTags: ['PatrolCar'],
    }),

    // מחיקת ניידת - וודאי שהנתיב תואם לשרת (ללא /delete אם לא מוגדר כך)
    deletePatrolCar: builder.mutation({
      query: (id) => ({
        url: `/patrol-cars/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['PatrolCar'],
    }),

    // עדכון סטטוס ניידת
    updateCarStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/patrol-cars/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['PatrolCar'],
    }),
  }),
  overrideExisting: false, 
});

export const { 
  useGetPatrolCarsQuery, 
  useAddPatrolCarMutation,
  useDeletePatrolCarMutation,
  useUpdateCarStatusMutation 
} = patrolCarsApi;