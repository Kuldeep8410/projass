import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import io from 'socket.io-client';
import { getExpertById } from '../services/api';
import { formatDateTime } from '../utils/formatters';

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5001';

export default function ExpertDetailPage() {
    const { id } = useParams();
    const [expert, setExpert] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExpert = async () => {
            try {
                const res = await getExpertById(id);
                setExpert(res.data);
            } catch (err) {
                toast.error('Failed to load expert details');
            } finally {
                setLoading(false);
            }
        };
        fetchExpert();
    }, [id]);

    useEffect(() => {
        // CRITICAL REQUIREMENT: Real-Time Slot Update via Socket.io
        const socket = io(SOCKET_URL);

        socket.emit('join_expert_room', id);

        socket.on('slot_booked', ({ date, time }) => {
            // Remove the booked slot securely from the UI in real-time
            setExpert((prevExpert) => {
                if (!prevExpert) return prevExpert;
                const remainingSlots = prevExpert.availableSlots.filter(
                    (slot) => !(slot.date === date && slot.time === time)
                );
                return { ...prevExpert, availableSlots: remainingSlots };
            });
            // Optional subtle toast to let user know someone else booked a slot they were looking at
            toast('A slot was just booked by someone else!', { icon: 'ℹ️' });
        });

        return () => {
            socket.disconnect();
        };
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-dark-700 border-t-primary-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!expert) {
        return (
            <div className="text-center py-20 text-slate-400">
                <h2 className="text-2xl font-bold text-slate-100 mb-2">Expert Not Found</h2>
                <Link to="/" className="text-primary-500 hover:text-primary-400 underline">Return to Listing</Link>
            </div>
        );
    }

    // Group slots by date for better UX
    const groupedSlots = expert.availableSlots.reduce((acc, slot) => {
        if (!acc[slot.date]) acc[slot.date] = [];
        acc[slot.date].push(slot.time);
        return acc;
    }, {});

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-4xl mx-auto pb-20"
        >
            <Link to="/" className="text-slate-400 hover:text-white flex items-center gap-2 mb-8 group w-fit">
                <span className="group-hover:-translate-x-1 transition-transform">&larr;</span> Back to Experts
            </Link>

            {/* Profile Header */}
            <div className="card p-8 mb-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="flex flex-col md:flex-row gap-6 items-start relative z-10">
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-dark-700 to-dark-900 border border-dark-600 flex items-center justify-center text-3xl shadow-xl shadow-black/40">
                        🧑‍💼
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl md:text-4xl font-bold text-slate-50">{expert.name}</h1>
                            <span className="px-3 py-1 bg-dark-900/80 border border-primary-500/30 text-primary-400 text-xs font-bold rounded-full">
                                {expert.category}
                            </span>
                        </div>
                        <p className="text-slate-400 flex items-center gap-4 text-sm mt-4">
                            <span className="flex items-center gap-1">⭐ {expert.rating.toFixed(1)} / 5.0 Rating</span>
                            <span className="w-1 h-1 rounded-full bg-slate-600"></span>
                            <span>💼 {expert.experience} Years Experience</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Real-time Slots */}
            <div>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-200">Available Slots</h2>
                    <div className="flex items-center gap-2 text-xs text-slate-400 bg-dark-800 px-3 py-1.5 rounded-full border border-dark-700">
                        <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                        Live Updates Active
                    </div>
                </div>

                {Object.keys(groupedSlots).length === 0 ? (
                    <div className="card p-10 text-center text-slate-400 border-dashed">
                        <div className="text-4xl mb-4 text-slate-600">📅</div>
                        <p className="text-lg">No slots available right now.</p>
                        <p className="text-sm mt-2 max-w-sm mx-auto">This expert is fully booked. Please check back later for cancellations or new openings.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {Object.keys(groupedSlots)
                            .sort((a, b) => new Date(a) - new Date(b))
                            .map((dateStr) => {
                                const { day } = formatDateTime(dateStr, '');
                                return (
                                    <div key={dateStr} className="card p-6">
                                        <h3 className="font-semibold text-lg text-primary-100 flex items-center gap-2 mb-4">
                                            <span className="text-slate-500">📅</span> {day}
                                        </h3>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                            {groupedSlots[dateStr]
                                                .sort()
                                                .map((time) => (
                                                    <Link
                                                        key={time}
                                                        to={`/book/${expert._id}?date=${dateStr}&time=${encodeURIComponent(time)}&name=${encodeURIComponent(expert.name)}`}
                                                        className="px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-center hover:border-primary-500 hover:text-primary-400 hover:bg-primary-500/5 hover:-translate-y-0.5 transition-all text-sm font-medium text-slate-300"
                                                    >
                                                        {time}
                                                    </Link>
                                                ))}
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                )}
            </div>
        </motion.div>
    );
}
