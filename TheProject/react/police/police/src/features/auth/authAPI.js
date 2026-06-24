import { baseApi } from '../../app/api/baseApi';
import { setCredentials } from './authSlice';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        params: { 
          name: credentials.name, 
          badgeNumber: credentials.badgeNumber 
        },
        // השרת מחזיר מחרוזת (String) של הטוקן
        responseHandler: (response) => response.text(),
      }),
      // async onQueryStarted(arg, { dispatch, queryFulfilled }) {
      //   try {
      //     const { data: token } = await queryFulfilled;
      //     // שליחת הטוקן ל-Slice (שם הוא יפוענח ויישמר ב-sessionStorage)
      //     dispatch(setCredentials(token));
      //   } catch (err) {
      //     console.error('Login error:', err);
      //   }
      // },
    }),
  }),
});

export const { useLoginMutation } = authApi;