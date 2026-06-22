import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, MessageCircle, User, Star, ChevronLeft, Users, Send } from "lucide-react";
import API_URL from "./config";



const MentorsPage = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [mentors, setMentors] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem("userInfo") || "{}");

    const [myRequests, setMyRequests] = useState([]);

    useEffect(() => {
        fetchMentors();
        if (user?._id) fetchMyRequests();
    }, []);

    const fetchMentors = async () => {
        try {
            // Fetch ALL tutors (remove userId to get everyone)
            const response = await fetch(`${API_URL}/chat/contacts?role=tutor`, {
                headers: {
                    'Authorization': `Bearer ${user.token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setMentors(data);
            } else {
                setMentors([]);
            }
        } catch (error) {
            console.error("Failed to fetch mentors", error);
            setMentors([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchMyRequests = async () => {
        try {
            const response = await fetch(`${API_URL}/requests/student/${user._id}`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setMyRequests(data);
            }
        } catch (error) {
            console.error("Failed to fetch requests", error);
        }
    };

    const handleRequestMentorship = async (mentorId) => {
        if (!user?._id) {
            alert("Please login to request mentorship");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/requests`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify({
                    studentId: user._id,
                    mentorId: mentorId,
                    message: "I would like to request mentorship from you."
                })
            });

            if (response.ok) {
                alert("Request sent successfully!");
                fetchMyRequests(); // Refresh status
            } else {
                const err = await response.json();
                alert(err.message || "Failed to send request");
            }
        } catch (error) {
            console.error("Error sending request", error);
        }
    };

    const getMentorStatus = (mentorId) => {
        // Check if I have a request for this mentor
        const req = myRequests.find(r => r.mentor._id === mentorId || r.mentor === mentorId);
        if (!req) return "none";
        return req.status; // pending, accepted, rejected
    };

    // Filter out self, and apply search
    const filteredMentors = mentors
        .filter(m => {
            const userId = user._id || user.id;
            const mentorId = m._id || m.id;
            return mentorId !== userId;
        })
        .filter(mentor =>
            mentor.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (mentor.interests && mentor.interests.some(i => i.toLowerCase().includes(searchTerm.toLowerCase())))
        );

    const isTutor = user?.role === 'tutor';

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                        <ChevronLeft className="w-5 h-5" />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 to-pink-400">
                        Find Mentors
                    </h1>
                </div>

                {/* Search */}
                <div className="relative mb-12 max-w-2xl">
                    <Search className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Find Mentors by skill or name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-800/50 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-fuchsia-500/50 transition-all backdrop-blur-sm"
                    />
                </div>

                {/* Mentors Grid */}
                {loading ? (
                    <div className="text-center py-20">
                        <div className="animate-spin w-8 h-8 border-2 border-fuchsia-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-slate-400">Loading mentors...</p>
                    </div>
                ) : filteredMentors.length === 0 ? (
                    <div className="text-center text-slate-500 py-20">
                        <Users className="w-16 h-16 mx-auto mb-4 opacity-30" />
                        <p>No mentors found matching "{searchTerm}"</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredMentors.map((mentor) => (
                            <motion.div
                                key={mentor._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-slate-800/40 border border-white/10 rounded-2xl p-6 backdrop-blur-sm hover:border-fuchsia-500/30 transition-all"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="relative">
                                        <img
                                            src={mentor.avatar || `https://ui-avatars.com/api/?name=${mentor.fullName}&background=random`}
                                            alt={mentor.fullName}
                                            className="w-16 h-16 rounded-full object-cover border-2 border-fuchsia-500/30"
                                        />
                                        <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-900"></div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-fuchsia-400 font-bold">₹800/hr</div>
                                        <div className="flex items-center justify-end gap-1 text-amber-400 text-sm mt-1">
                                            <Star className="w-3 h-3 fill-current" />
                                            <span>{mentor.rating || 4.9}</span>
                                            <span className="text-slate-500 ml-1">({mentor.reviews || 0} Reviews)</span>
                                        </div>
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold text-white mb-2">{mentor.fullName}</h3>

                                <div className="flex flex-wrap gap-2 mb-6">
                                    {mentor.interests?.slice(0, 3).map((skill, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-white/5 rounded-lg text-xs font-medium text-slate-300 border border-white/5">
                                            {skill}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex gap-2">
                                    {(() => {
                                        const status = getMentorStatus(mentor._id);

                                        // If viewing as a tutor — only show Chat button (no mentorship requests between tutors)
                                        if (isTutor) {
                                            return (
                                                <Link
                                                    to={`/chat?mentor=${mentor._id}`}
                                                    className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:scale-[1.02] active:scale-[0.98] text-sm font-bold transition-all flex items-center justify-center gap-2"
                                                >
                                                    <MessageCircle className="w-4 h-4" />
                                                    Message
                                                </Link>
                                            );
                                        }

                                        if (status === "accepted") {
                                            return (
                                                <Link
                                                    to={`/chat?mentor=${mentor._id}`}
                                                    className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:scale-[1.02] active:scale-[0.98] text-sm font-bold transition-all flex items-center justify-center gap-2"
                                                >
                                                    <MessageCircle className="w-4 h-4" />
                                                    Chat
                                                </Link>
                                            );
                                        }

                                        if (status === "pending") {
                                            return (
                                                <button
                                                    disabled
                                                    className="w-full px-4 py-2 rounded-xl bg-white/5 text-slate-400 text-sm font-bold flex items-center justify-center gap-2 cursor-not-allowed border border-white/5"
                                                >
                                                    <Send className="w-4 h-4" />
                                                    Request Sent
                                                </button>
                                            );
                                        }

                                        if (status === "rejected") {
                                            return (
                                                <button
                                                    disabled
                                                    className="w-full px-4 py-2 rounded-xl bg-red-500/10 text-red-500 text-sm font-bold flex items-center justify-center gap-2 cursor-not-allowed border border-red-500/10 transition-all"
                                                >
                                                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                                                    Rejected
                                                </button>
                                            );
                                        }

                                        return (
                                            <button
                                                onClick={() => handleRequestMentorship(mentor._id)}
                                                className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:scale-[1.02] active:scale-[0.98] text-sm font-bold transition-all flex items-center justify-center gap-2"
                                            >
                                                <User className="w-4 h-4" />
                                                Request Mentorship
                                            </button>
                                        );
                                    })()}

                                </div>

                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MentorsPage;
