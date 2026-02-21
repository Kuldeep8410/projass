import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = () => {
    const location = useLocation();

    return (
        <div className="min-h-screen flex flex-col pt-16">
            {/* Dynamic Navbar */}
            <nav className="fixed top-0 left-0 right-0 h-16 bg-dark-900/80 backdrop-blur-md border-b border-dark-700/50 z-50 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold shadow-lg shadow-primary-500/30 group-hover:shadow-primary-500/50 transition-all">
                            E
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
                            ExpertConnect
                        </span>
                    </Link>

                    <div className="flex items-center gap-4">
                        <Link
                            to="/my-bookings"
                            className="text-slate-300 hover:text-white transition-colors text-sm font-medium"
                        >
                            My Bookings
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Main Content Area */}
            <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="h-full"
                    >
                        <Outlet />
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* Simple Footer */}
            <footer className="border-t border-dark-700/50 py-6 mt-12 bg-dark-900">
                <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
                    &copy; {new Date().getFullYear()} ExpertConnect. All rights reserved.
                </div>
            </footer>
        </div>
    );
};

export default Layout;
