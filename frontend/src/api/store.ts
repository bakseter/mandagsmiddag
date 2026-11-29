import { configureStore } from '@reduxjs/toolkit';

import dinnerApi from '@/api/dinner';
import messageApi from '@/api/message';
import penaltyApi from '@/api/penalty';
import ratingApi from '@/api/rating';
import scoreApi from '@/api/score';
import tmdbApi from '@/api/tmdb';
import userApi from '@/api/user';

export const store = configureStore({
    reducer: {
        [dinnerApi.reducerPath]: dinnerApi.reducer,
        [messageApi.reducerPath]: messageApi.reducer,
        [penaltyApi.reducerPath]: penaltyApi.reducer,
        [ratingApi.reducerPath]: ratingApi.reducer,
        [scoreApi.reducerPath]: scoreApi.reducer,
        [userApi.reducerPath]: userApi.reducer,
        [tmdbApi.reducerPath]: tmdbApi.reducer,
    },
    middleware: (getDefaultMiddleware) => [
        ...getDefaultMiddleware(),
        dinnerApi.middleware,
        messageApi.middleware,
        penaltyApi.middleware,
        ratingApi.middleware,
        scoreApi.middleware,
        userApi.middleware,
        tmdbApi.middleware,
    ],
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
