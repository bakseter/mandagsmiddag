import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { z } from 'zod';

import { backendUrl } from '@/api/common';

const scoreSchema = z.object({
    userId: z.number(),
    name: z.string(),
    email: z.string(),
    filmPoints: z.number(),
    foodPoints: z.number(),
    penaltyPoints: z.number(),
    totalPoints: z.number(),
    dinnersAttended: z.number(),
});

type Score = z.infer<typeof scoreSchema>;

const scoreApi = createApi({
    reducerPath: 'scoreApi',
    baseQuery: fetchBaseQuery({
        baseUrl: `${backendUrl}/score`,
    }),
    tagTypes: ['Score'],
    endpoints: (builder) => ({
        getScores: builder.query<Score[], null>({
            query: () => '',
            transformResponse: (response) =>
                z.array(scoreSchema).parse(response),
            providesTags: ['Score'],
        }),

        getScoreForUser: builder.query<Score, null>({
            query: () => `/user`,
            transformResponse: (response) => scoreSchema.parse(response),
            providesTags: ['Score'],
        }),
    }),
});

export const { useGetScoresQuery, useGetScoreForUserQuery } = scoreApi;
export { type Score };
export default scoreApi;
