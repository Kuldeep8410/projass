import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import ExpertListingPage from './pages/ExpertListingPage';
import ExpertDetailPage from './pages/ExpertDetailPage';
import BookingPage from './pages/BookingPage';
import MyBookingsPage from './pages/MyBookingsPage';

function App() {
  return (
    <Router>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#f8fafc',
            border: '1px solid #334155',
          },
          success: {
            iconTheme: { primary: '#14b8a6', secondary: '#1e293b' },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<ExpertListingPage />} />
          <Route path="experts/:id" element={<ExpertDetailPage />} />
          <Route path="book/:id" element={<BookingPage />} />
          <Route path="my-bookings" element={<MyBookingsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
