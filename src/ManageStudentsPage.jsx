import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, Users, Trash2, ShieldOff, Shield, Search, Clock } from "lucide-react";
import API_URL from "./config";

const ManageStudentsPage = () => {
    const user = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [blockModal, setBlockModal] = useState(null); // { studentId, studentName }
    const [blockHours, setBlockHours] = useState(24);
    const [blocking, setBlocking] = useState(false);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        setLoading(true);
        try {
            // 1. Fetch Students from Courses
            const courseRes = await fetch(`${API_URL}/courses?mentor=${user._id}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            
            // 2. Fetch Students from Accepted Mentorship Requests
            const requestRes = await fetch(`${API_URL}/requests/mentor/${user._id}?status=accepted`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            const studentMap = new Map();

            if (courseRes.ok) {
                const courses = await courseRes.json();
                courses.forEach(course => {
                    (course.enrolledStudents || []).forEach(s => {
                        if (!studentMap.has(s._id)) {
                            studentMap.set(s._id, { 
                                ...s, 
                                connections: [`Course: ${course.title}`],
                                courseIds: [course._id],
                                requestIds: []
                            });
                        } else {
                            const existing = studentMap.get(s._id);
                            existing.connections.push(`Course: ${course.title}`);
                            existing.courseIds.push(course._id);
                        }
                    });
                });
            }

            if (requestRes.ok) {
                const requests = await requestRes.json();
                requests.forEach(req => {
                    const s = req.student;
                    if (!studentMap.has(s._id)) {
                        studentMap.set(s._id, {
                            ...s,
                            connections: ["Direct Mentorship"],
                            courseIds: [],
                            requestIds: [req._id]
                        });
                    } else {
                        const existing = studentMap.get(s._id);
                        if (!existing.connections.includes("Direct Mentorship")) {
                            existing.connections.push("Direct Mentorship");
                            existing.requestIds.push(req._id);
                        }
                    }
                });
            }

            setStudents(Array.from(studentMap.values()));
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleUnenroll = async (student) => {
        const studentId = student._id;
        if (!window.confirm(`Remove ${student.fullName} from your students? This will remove them from your courses and end direct mentorship.`)) return;
        
        try {
            // Remove from courses
            if (student.courseIds?.length > 0) {
                await fetch(`${API_URL}/courses/unenroll`, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${user.token}`, "Content-Type": "application/json" },
                    body: JSON.stringify({ mentorId: user._id, studentId })
                });
            }

            // Remove mentorship requests
            if (student.requestIds?.length > 0) {
                for (const requestId of student.requestIds) {
                    await fetch(`${API_URL}/requests/${requestId}`, {
                        method: "DELETE",
                        headers: { Authorization: `Bearer ${user.token}` }
                    });
                }
            }

            setStudents(prev => prev.filter(s => s._id !== studentId));
            alert("Student removed successfully.");
        } catch (e) {
            console.error(e);
        }
    };

    const handleBlock = async () => {
        if (!blockModal) return;
        setBlocking(true);
        try {
            const blockedUntil = new Date(Date.now() + blockHours * 3600 * 1000).toISOString();
            const res = await fetch(`${API_URL}/users/${blockModal.studentId}/block`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${user.token}`, "Content-Type": "application/json" },
                body: JSON.stringify({ blockedUntil, reason: `Blocked by mentor for ${blockHours}h` })
            });
            if (res.ok) {
                alert(`${blockModal.studentName} has been blocked for ${blockHours} hour(s).`);
                setBlockModal(null);
                fetchStudents();
            } else {
                const data = await res.json();
                alert(data.message || "Failed to block student.");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setBlocking(false);
        }
    };

    const handleUnblock = async (studentId, studentName) => {
        try {
            const res = await fetch(`${API_URL}/users/${studentId}/block`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${user.token}`, "Content-Type": "application/json" },
                body: JSON.stringify({ blockedUntil: null })
            });
            if (res.ok) {
                alert(`${studentName} has been unblocked.`);
                fetchStudents();
            }
        } catch (e) {
            console.error(e);
        }
    };

    const isBlocked = (student) => {
        return student.blockedUntil && new Date(student.blockedUntil) > new Date();
    };

    const filtered = students.filter(s =>
        s.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans p-6 pb-20">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <Link to="/dashboard" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition">
                        <ChevronLeft className="w-5 h-5 text-slate-400" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 to-pink-400">
                            Manage Students
                        </h1>
                        <p className="text-slate-400 text-sm mt-1">Students enrolled in your courses</p>
                    </div>
                </div>

                {/* Search */}
                <div className="relative mb-6">
                    <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-slate-800/50 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-fuchsia-500/50 transition-all"
                    />
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-3 mb-6">
                    <div className="px-4 py-3 bg-slate-800/40 border border-white/5 rounded-xl inline-flex items-center gap-2 text-sm text-slate-400">
                        <Users className="w-4 h-4 text-fuchsia-400" />
                        <span><span className="text-white font-semibold">{students.length}</span> total enrolled students</span>
                    </div>
                    {students.filter(s => isBlocked(s)).length > 0 && (
                        <div className="px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl inline-flex items-center gap-2 text-sm text-red-400 animate-pulse">
                            <ShieldOff className="w-4 h-4" />
                            <span><span className="font-semibold">{students.filter(s => isBlocked(s)).length}</span> student(s) currently blocked</span>
                        </div>
                    )}
                </div>

                {/* Table */}
                {loading ? (
                    <div className="text-center py-20">
                        <div className="animate-spin w-8 h-8 border-2 border-fuchsia-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-slate-400">Loading students...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-20 text-slate-500">
                        <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
                        <p>{search ? `No students matching "${search}"` : "No students enrolled yet."}</p>
                    </div>
                ) : (
                    <div className="bg-slate-800/40 border border-white/5 rounded-2xl overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/5">
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Student</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">Enrolled In</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                                    <th className="text-right px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filtered.map(student => (
                                    <tr key={student._id} className={`hover:bg-white/5 transition-colors ${isBlocked(student) ? 'opacity-60' : ''}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.fullName)}&background=random`}
                                                    alt={student.fullName}
                                                    className="w-10 h-10 rounded-full object-cover border border-white/10 flex-shrink-0"
                                                />
                                                <div>
                                                    <div className="font-medium text-sm text-white">{student.fullName}</div>
                                                    <div className="text-xs text-slate-500">{student.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 hidden md:table-cell">
                                            <div className="flex flex-wrap gap-1">
                                                {student.connections?.map((c, i) => (
                                                    <span key={i} className={`text-[10px] px-2 py-0.5 rounded border ${c === 'Direct Mentorship' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20'}`}>
                                                        {c}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {isBlocked(student) ? (
                                                <div>
                                                    <span className="text-xs px-2.5 py-1 rounded-full bg-red-500/20 text-red-400 font-medium">Blocked</span>
                                                    <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        Until {new Date(student.blockedUntil).toLocaleString()}
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-medium">Active</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {isBlocked(student) ? (
                                                    <button
                                                        onClick={() => handleUnblock(student._id, student.fullName)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-all"
                                                    >
                                                        <Shield className="w-3.5 h-3.5" /> Unblock
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => setBlockModal({ studentId: student._id, studentName: student.fullName })}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 transition-all"
                                                    >
                                                        <ShieldOff className="w-3.5 h-3.5" /> Block
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleUnenroll(student)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600/20 text-red-400 hover:bg-red-500/30 transition-all"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" /> Remove
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Block Duration Modal */}
            {blockModal && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-slate-800 border border-white/10 rounded-3xl w-full max-w-md p-6 shadow-2xl">
                        <h3 className="text-xl font-bold mb-1">Block Student</h3>
                        <p className="text-slate-400 text-sm mb-6">
                            Block <span className="text-white font-semibold">{blockModal.studentName}</span> for a specific duration.
                        </p>
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-300 mb-3">Block Duration</label>
                            <div className="grid grid-cols-4 gap-2">
                                {[1, 6, 24, 72, 168, 336, 720, 0].map(h => (
                                    <button
                                        key={h}
                                        onClick={() => setBlockHours(h || 720)}
                                        className={`py-2 rounded-xl text-sm font-medium transition-all border ${blockHours === (h || 720)
                                            ? 'bg-fuchsia-600 border-fuchsia-500 text-white'
                                            : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                                    >
                                        {h === 0 ? '30d' : h === 168 ? '1 week' : h === 336 ? '2 weeks' : h === 720 ? '1 month' : `${h}h`}
                                    </button>
                                ))}
                            </div>
                            <div className="mt-4">
                                <label className="text-xs text-slate-500 mb-1 block">Custom hours</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={blockHours}
                                    onChange={e => setBlockHours(Number(e.target.value))}
                                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-fuchsia-500 focus:outline-none text-sm"
                                    placeholder="Custom hours..."
                                />
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setBlockModal(null)}
                                className="flex-1 py-3 bg-slate-700/50 hover:bg-slate-700 text-white rounded-xl font-medium transition-colors text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleBlock}
                                disabled={blocking}
                                className="flex-1 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:opacity-90 text-white rounded-xl font-medium transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <ShieldOff className="w-4 h-4" />
                                {blocking ? "Blocking..." : `Block for ${blockHours}h`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageStudentsPage;
