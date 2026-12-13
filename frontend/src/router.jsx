import { createBrowserRouter } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import RootLayout from './components/layout/RootLayout.jsx';
import { AdminRoute, GuestRoute, ProtectedRoute } from './components/layout/RouteGuards.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminEventForm from './pages/admin/AdminEventForm.jsx';
import EventDetail from './pages/EventDetail.jsx';
import Forbidden from './pages/Forbidden.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import MyBookings from './pages/MyBookings.jsx';
import NotFound from './pages/NotFound.jsx';
import Register from './pages/Register.jsx';
import RouteError from './pages/RouteError.jsx';
import Saved from './pages/Saved.jsx';
import TicketPage from './pages/TicketPage.jsx';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <Login /> },
          { path: '/register', element: <Register /> }
        ]
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: '/', element: <Home /> },
              { path: '/events/:id', element: <EventDetail /> },
              { path: '/saved', element: <Saved /> },
              { path: '/bookings', element: <MyBookings /> },
              { path: '/bookings/:id', element: <TicketPage /> },
              {
                element: <AdminRoute />,
                children: [
                  { path: '/admin', element: <AdminDashboard /> },
                  { path: '/admin/events/new', element: <AdminEventForm /> },
                  { path: '/admin/events/:id/edit', element: <AdminEventForm /> }
                ]
              }
            ]
          }
        ]
      },
      { path: '/403', element: <Forbidden /> },
      { path: '*', element: <NotFound /> }
    ]
  }
]);
