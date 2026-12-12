import { BrowserRouter, Route, Routes } from 'react-router';

import { useGetCurrentUserQuery } from '@/api/user';
import ErrorBoundary from '@/components/error-boundary';
import Layout from '@/layouts/layout';
import AddRatingPage from '@/pages/add-rating-page';
import AdminPenaltyPage from '@/pages/admin-penalty-page';
import AdminRatingsPage from '@/pages/admin-ratings-page';
import ChatPage from '@/pages/chat-page';
import DinnersPage from '@/pages/dinners-page';
import EditDinnerPage from '@/pages/edit-dinner-page';
import EditRatingPage from '@/pages/edit-rating-page';
import NewDinnerPage from '@/pages/new-dinner-page';
import NewPenaltyPage from '@/pages/new-penalty-page';
import ScorePage from '@/pages/score-page';
import WrappedPage from '@/pages/wrapped-page';

const App = () => {
    const { data: currentUser } = useGetCurrentUserQuery();

    return (
        <BrowserRouter>
            <ErrorBoundary>
                <Routes>
                    <Route element={<Layout />}>
                        <Route path="/" element={<DinnersPage />} />

                        <Route path="/chat" element={<ChatPage />} />

                        <Route path="/poeng" element={<ScorePage />} />

                        <Route path="/wrapped" element={<WrappedPage />} />

                        <Route
                            path="/middag/:dinnerId/rediger"
                            element={<EditDinnerPage />}
                        />

                        <Route
                            path="/middag/:dinnerId/rating/:ratingId/rediger"
                            element={<EditRatingPage />}
                        />

                        <Route
                            path="/middag/:dinnerId/rating/ny"
                            element={<AddRatingPage />}
                        />

                        {currentUser?.isAdmin && (
                            <>
                                <Route
                                    path="/middag/ny"
                                    element={<NewDinnerPage />}
                                />

                                <Route
                                    path="/admin/ratings"
                                    element={<AdminRatingsPage />}
                                />

                                <Route
                                    path="/admin/penalty"
                                    element={<AdminPenaltyPage />}
                                />

                                <Route
                                    path="/admin/penalty/ny"
                                    element={<NewPenaltyPage />}
                                />
                            </>
                        )}
                    </Route>
                </Routes>
            </ErrorBoundary>
        </BrowserRouter>
    );
};

export default App;
