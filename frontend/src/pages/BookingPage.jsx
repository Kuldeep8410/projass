import { useState } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { createBooking } from '../services/api';
import { formatDateTime } from '../utils/formatters';

export default function BookingPage() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const selectedDate = searchParams.get('date');
    const selectedTime = searchParams.get('time');
    const expertName = searchParams.get('name');

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    // Simple state-based form (or use react-hook-form as installed via npm)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        notes: '',
    });

    const [errors, setErrors] = useState({});

    if (!selectedDate || !selectedTime || !id) {
        return (
            <div className="text-center py-20 text-slate-400">
                <h2 className="text-2xl font-bold mb-4">Invalid Booking Request</h2>
                <Link to="/" className="btn-primary inline-flex">Return Home</Link>
            </div>
        );
    }

    const { day } = formatDateTime(selectedDate, '');

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email))
            newErrors.email = 'Valid email is required';
        if (!formData.phone.trim() || formData.phone.length < 5)
            newErrors.phone = 'Valid phone number required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);

        try {
            // 1. Critical Requirement: Handle Race condition errors correctly below
            await createBooking({
                expertId: id,
                user: {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                },
                date: selectedDate,
                time: selectedTime,
                notes: formData.notes,
            });

            setSuccess(true);
            toast.success('Session booked successfully!');

        } catch (err) {
            // If db throws 409 conflict (unique index hit) -> someone else took it.
            if (err.response?.status === 409) {
                toast.error('Oh no! That slot was just booked by someone else.', {
                    icon: '🛑',
                    duration: 5000,
                });
                // Immediately boot them back to the expert page to pick a new slot
                setTimeout(() => navigate(`/experts/${id}`), 2500);
            } else {
                toast.error(err.response?.data?.message || 'Failed to finish booking. Please try again.');
                setIsSubmitting(false);
            }
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl mx-auto pb-20"
        >
            <Link to={`/experts/${id}`} className="text-slate-400 hover:text-white flex items-center gap-2 mb-8 group w-fit">
                <span className="group-hover:-translate-x-1 transition-transform">&larr;</span> Back to slots
            </Link>

            <AnimatePresence mode="wait">
                {success ? (
                    <motion.div
                        key="success"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="card p-10 text-center space-y-6"
                    >
                        <div className="w-20 h-20 bg-primary-500/20 text-primary-500 rounded-full flex items-center justify-center text-4xl mx-auto ring-4 ring-primary-500/10">
                            ✓
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-50 mb-2">Booking Confirmed!</h2>
                            <p className="text-slate-400">
                                You are booked with <strong className="text-slate-200">{expertName}</strong> on <strong className="text-slate-200">{day}</strong> at <strong className="text-slate-200">{selectedTime}</strong>.
                            </p>
                        </div>
                        <div className="pt-6 mt-6 border-t border-dark-700/50">
                            <Link to="/my-bookings" className="btn-primary w-full">View My Bookings</Link>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div key="form" initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                        <div className="card shadow-2xl overflow-hidden relative">
                            <div className="bg-dark-900 border-b border-dark-700 p-6 flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-100">Confirm Booking</h2>
                                    <p className="text-primary-400 text-sm font-medium mt-1">
                                        {expertName} &bull; {day} at {selectedTime}
                                    </p>
                                </div>
                                <div className="text-4xl">🗓️</div>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                                        className={`input-field ${errors.name ? 'border-rose-500 focus:ring-rose-500' : ''}`}
                                        placeholder="Jane Doe"
                                    />
                                    {errors.name && <p className="text-rose-500 text-xs mt-1">{errors.name}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                                        className={`input-field ${errors.email ? 'border-rose-500 focus:ring-rose-500' : ''}`}
                                        placeholder="jane@example.com"
                                    />
                                    {errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={e => setFormData(f => ({ ...f, phone: e.target.value }))}
                                        className={`input-field ${errors.phone ? 'border-rose-500 focus:ring-rose-500' : ''}`}
                                        placeholder="+1 (555) 000-0000"
                                    />
                                    {errors.phone && <p className="text-rose-500 text-xs mt-1">{errors.phone}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Notes for Expert (Optional)</label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={e => setFormData(f => ({ ...f, notes: e.target.value }))}
                                        className="input-field min-h-[100px] resize-y"
                                        placeholder="Anything specific you'd like to discuss?"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="btn-primary w-full h-12 text-lg disabled:bg-dark-700 disabled:text-slate-500"
                                >
                                    {isSubmitting ? (
                                        <div className="w-6 h-6 border-2 border-dark-900 border-t-white rounded-full animate-spin"></div>
                                    ) : 'Confirm Booking'}
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
