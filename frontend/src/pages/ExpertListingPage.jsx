import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getExperts } from '../services/api';
import toast from 'react-hot-toast';

const CategoryBadge = ({ category }) => (
    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-dark-700/50 text-primary-300 border border-primary-900/50">
        {category}
    </span>
);

export default function ExpertListingPage() {
    const [experts, setExperts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const categories = ['', 'Medical', 'Finance', 'Legal', 'Tech Consulting'];

    const fetchExperts = async () => {
        try {
            setLoading(true);
            const res = await getExperts({ page, search, category, limit: 10 });
            setExperts(res.data.experts);
            setTotalPages(res.data.totalPages);
        } catch (err) {
            toast.error('Failed to fetch experts');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Delay fetching slightly to avoid spamming on every keystroke
        const debounceTimer = setTimeout(fetchExperts, 300);
        return () => clearTimeout(debounceTimer);
    }, [page, search, category]);

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(1); // Reset to first page
    };

    const handleCategoryChange = (e) => {
        setCategory(e.target.value);
        setPage(1);
    };

    return (
        <div className="space-y-8 pb-10">
            <header className="space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-teal-200">
                    Find the Right Expert
                </h1>
                <p className="text-slate-400 max-w-2xl text-lg">
                    Book real-time sessions with top-tier professionals seamlessly.
                </p>
            </header>

            {/* Filters Area */}
            <section className="bg-dark-800/50 backdrop-blur-sm border border-dark-700 p-4 rounded-2xl shadow-xl flex flex-col md:flex-row gap-4">
                <input
                    type="text"
                    placeholder="Search expert by name..."
                    value={search}
                    onChange={handleSearchChange}
                    className="input-field flex-1"
                />
                <select
                    value={category}
                    onChange={handleCategoryChange}
                    className="input-field w-full md:w-64 appearance-none"
                >
                    <option value="">All Categories</option>
                    {categories.filter(c => c).map((c) => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
            </section>

            {/* Grid List */}
            <section className="min-h-[400px]">
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="w-12 h-12 border-4 border-dark-700 border-t-primary-500 rounded-full animate-spin"></div>
                    </div>
                ) : experts.length === 0 ? (
                    <div className="text-center text-slate-500 py-12 flex flex-col items-center">
                        <div className="text-6xl mb-4">🔍</div>
                        <p className="text-xl">No experts found.</p>
                        <button onClick={() => { setSearch(''); setCategory(''); }} className="mt-4 text-primary-400 hover:text-primary-300">
                            Clear filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {experts.map((expert, idx) => (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                key={expert._id}
                            >
                                <Link to={`/experts/${expert._id}`} className="block card p-6 hover:-translate-y-1 hover:shadow-primary-500/10 hover:border-primary-500/30 transition-all duration-300 group">
                                    <div className="flex justify-between items-start mb-4">
                                        <CategoryBadge category={expert.category} />
                                        <div className="flex items-center text-yellow-400 text-sm font-medium bg-dark-900/50 px-2 py-1 rounded">
                                            ★ {expert.rating.toFixed(1)}
                                        </div>
                                    </div>

                                    <h3 className="text-xl font-bold text-slate-100 group-hover:text-primary-400 transition-colors mb-1">
                                        {expert.name}
                                    </h3>
                                    <p className="text-slate-400 text-sm mb-6 flex items-center gap-2">
                                        <span className="w-4 h-4 rounded-full bg-slate-700 inline-flex items-center justify-center text-[10px]">💼</span>
                                        {expert.experience} years experience
                                    </p>

                                    <div className="border-t border-dark-700/50 pt-4 flex justify-between items-center text-sm">
                                        <span className="text-slate-300">
                                            {expert.availableSlots.length} slots available
                                        </span>
                                        <span className="text-primary-500 group-hover:translate-x-1 transition-transform inline-block">
                                            Book &rarr;
                                        </span>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => p - 1)}
                        className="btn-secondary px-6"
                    >
                        Prev
                    </button>
                    <div className="flex items-center px-4 font-medium text-slate-400">
                        {page} / {totalPages}
                    </div>
                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage(p => p + 1)}
                        className="btn-secondary px-6"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
