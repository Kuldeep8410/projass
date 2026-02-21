import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { getBookingsByEmail } from '../services/api';
import { formatDateTime } from '../utils/formatters';

const StatusBadge = ({ status }) => {
    const styles = {
        Pending: 'bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/30',
        Confirmed: 'bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/30',
        Completed: 'bg-slate-500/10 text-slate-400 ring-1 ring-slate-500/30',
    };
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[status] || styles.Pending}`}>
            {status}
        </span>
    );
};

export default function MyBookingsPage() {
    const [email, setEmail] = useState('');
    const [bookings, setBookings] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [loading, setLoading] = useState(false);

    const fetchBookings = async (e) => {
        e.preventDefault();
        if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
            toast.error('Please enter a valid email address');
            return;
        }

        setLoading(true);
        try {
            const res = await getBookingsByEmail(email);
            setBookings(res.data);
            setHasSearched(true);
        } catch (err) {
            toast.error('Failed to fetch bookings');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <header className="mb-10 text-center">
                <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-teal-200 mb-4">
                    My Bookings
                </h1>
                <p className="text-slate-400">Enter your email to view your upcoming and past expert sessions.</p>
            </header>

            {/* Search Input */}
            <div className="card max-w-lg mx-auto p-6 mb-12 shadow-primary-500/5">
                <form onSubmit={fetchBookings} className="flex gap-4">
                    <input
                        type="email"
                        placeholder="Enter your email address..."
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input-field flex-1"
                    />
                    <button type="submit" disabled={loading} className="btn-primary whitespace-nowrap px-6">
                        {loading ? 'Searching...' : 'Find Sessions'}
                    </button>
                </form>
            </div>

            {/* Results */}
            <AnimatePresence>
                {hasSearched && !loading && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        {bookings.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                <div className="text-5xl mb-4">📭</div>
                                <p className="text-lg">No bookings found for {email}</p>
                            </div>
                        ) : (
                            bookings.map((booking, idx) => {
                                const { day } = formatDateTime(booking.date, '');
                                return (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.98 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: idx * 0.1 }}
                                        key={booking._id}
                                        className="card p-6 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center hover:border-dark-600 transition-colors"
                                    >
                                        <div className="flex gap-4 items-start">
                                            <div className="w-12 h-12 bg-dark-900 border border-dark-700 rounded-xl flex items-center justify-center text-xl shadow-inner">
                                                🗓️
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h3 className="text-lg font-bold text-slate-100">
                                                        {booking.expertId?.name || 'Unknown Expert'}
                                                    </h3>
                                                    {booking.expertId?.category && (
                                                        <span className="text-xs text-primary-500 bg-primary-500/10 px-2 py-0.5 rounded">
                                                            {booking.expertId.category}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-slate-400 text-sm flex items-center gap-2">
                                                    <span className="font-medium text-slate-300">{day}</span>
                                                    <span>&bull;</span>
                                                    <span className="font-medium text-slate-300">{booking.time}</span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-2 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t border-dark-700/50 md:border-t-0">
                                            <StatusBadge status={booking.status} />
                                            <span className="text-xs text-slate-500 font-mono">ID: {booking._id.slice(-6)}</span>
                                        </div>
                                    </motion.div>
                                );
                            })
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
