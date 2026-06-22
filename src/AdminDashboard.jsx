import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    LayoutDashboard, Users, BookOpen, DollarSign, Shield, ShieldOff,
    CheckCircle, XCircle, Search, Home, LogOut, TrendingUp, UserCheck, Clock, Bell
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import API_URL from "./config";

const AdminDashboard = () => {
    const [user] = useState(() => JSON.parse(localStorage.getItem("userInfo") || "{}"));
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [activeTab, setActiveTab] = useState("overview");
    const [userSearch, setUserSearch] = useState("");
    const [loading, setLoading] = useState(true);

    // Broadcast state
    const [showBroadcastModal, setShowBroadcastModal] = useState(false);
    const [broadcastData, setBroadcastData] = useState({ title: "", message: "" });
    const [broadcasting, setBroadcasting] = useState(false);

    const headers = { Authorization: `Bearer ${user.token}` };

    useEffect(() => {
        if (user.role !== "admin") {
            window.location.href = "/dashboard";
            return;
        }
        fetchStats();
        fetchUsers();
        fetchCourses();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await fetch(`${API_URL}/admin/stats`, { headers });
            if (res.ok) setStats(await res.json());
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const fetchUsers = async (search = "") => {
        try {
            const res = await fetch(`${API_URL}/admin/users?search=${search}`, { headers });
            if (res.ok) {
                const data = await res.json();
                setUsers(data.users);
            }
        } catch (e) { console.error(e); }
    };

    const fetchCourses = async () => {
        try {
            const res = await fetch(`${API_URL}/admin/courses`, { headers });
            if (res.ok) {
                const data = await res.json();
                setCourses(data.courses);
            }
        } catch (e) { console.error(e); }
    };

    const toggleBan = async (userId) => {
        try {
            const res = await fetch(`${API_URL}/admin/users/${userId}/ban`, {
                method: "PUT", headers
            });
            if (res.ok) fetchUsers(userSearch);
        } catch (e) { console.error(e); }
    };

    const toggleVerify = async (userId) => {
        try {
            const res = await fetch(`${API_URL}/admin/users/${userId}/verify`, { method: "PUT", headers });
            if (res.ok) fetchUsers(userSearch);
        } catch (e) { console.error(e); }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm("Are you sure you want to permanently delete this user?")) return;
        try {
            const res = await fetch(`${API_URL}/admin/users/${userId}`, { method: "DELETE", headers });
            if (res.ok) fetchUsers(userSearch);
        } catch (e) { console.error(e); }
    };

    const handleDeleteCourse = async (courseId) => {
        if (!window.confirm("Are you sure you want to permanently delete this course?")) return;
        try {
            const res = await fetch(`${API_URL}/admin/courses/${courseId}`, { method: "DELETE", headers });
            if (res.ok) {
                fetchCourses();
            }
        } catch (e) { console.error(e); }
    };

    const handleCourseAction = async (courseId, action) => {
        try {
            const res = await fetch(`${API_URL}/admin/courses/${courseId}/${action}`, {
                method: "PUT",
                headers: { ...headers, "Content-Type": "application/json" },
                body: JSON.stringify({ reason: action === "reject" ? "Does not meet quality standards." : undefined })
            });
            if (res.ok) fetchCourses();
        } catch (e) { console.error(e); }
    };

    const handleBroadcast = async (e) => {
        e.preventDefault();
        setBroadcasting(true);
        try {
            const res = await fetch(`${API_URL}/admin/broadcast`, {
                method: "POST",
                headers: { ...headers, "Content-Type": "application/json" },
                body: JSON.stringify(broadcastData)
            });
            const data = await res.json();
            if (res.ok) {
                alert(data.message || "Message broadcasted!");
                setShowBroadcastModal(false);
                setBroadcastData({ title: "", message: "" });
            } else {
                alert(data.message || "Broadcast failed");
            }
        } catch (e) {
            console.error(e);
            alert("Broadcast failed");
        } finally {
            setBroadcasting(false);
        }
    };

    const kpiCards = [
        { label: "Total Users", value: stats?.totalUsers || 0, icon: Users, color: "from-blue-500 to-cyan-500", sub: `${stats?.totalStudents || 0} Students · ${stats?.totalTutors || 0} Tutors` },
        { label: "Total Revenue", value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: "from-emerald-500 to-green-500", sub: "All time" },
        { label: "Active Courses", value: stats?.activeCourses || 0, icon: BookOpen, color: "from-violet-500 to-purple-500", sub: "Approved & Live" },
        { label: "Pending Approval", value: stats?.pendingCourses || 0, icon: Clock, color: "from-amber-500 to-orange-500", sub: "Awaiting review" },
    ];

    const pendingTutorsCount = users.filter(u => u.role === 'tutor' && !u.isVerified).length;
    const pendingCourses = courses.filter(course => course.status === 'pending');

    const tabs = [
        { id: "overview", label: "Overview", icon: TrendingUp },
        { id: "tutorRequests", label: "Teacher Requests", icon: UserCheck, badge: pendingTutorsCount },
        { id: "mentors", label: "Manage Mentors", icon: Users },
        { id: "users", label: "Students", icon: Users },
        { id: "approvals", label: "Course Approvals", icon: CheckCircle, badge: pendingCourses.length },
        { id: "courses", label: "Courses", icon: BookOpen },
    ];

    if (user.role !== "admin") return null;

    return (
        <div className="flex h-screen bg-slate-900 text-white font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 border-r border-white/5 flex flex-col hidden md:flex">
                <div className="p-6 border-b border-white/5">
                    <Link to="/home" className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-500 to-pink-500">
                        EdTech
                    </Link>
                    <div className="mt-2 text-xs px-2 py-1 rounded border border-white/10 inline-block text-slate-400 capitalize">
                        Admin Portal
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <Link to="/home" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                        <Home className="w-5 h-5" />
                        <span className="font-medium flex-1">Home</span>
                    </Link>
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800 text-white border border-white/5 shadow-lg shadow-black/20">
                        <LayoutDashboard className="w-5 h-5 text-red-400" />
                        <span className="font-medium">Admin Dashboard</span>
                    </div>
                </nav>

                <div className="p-4 border-t border-white/5">
                    <button
                        onClick={() => { localStorage.removeItem("userInfo"); window.location.href = "/login"; }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium">Log Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Topbar */}
                <header className="h-20 border-b border-white/5 bg-slate-900/50 backdrop-blur-xl flex items-center justify-between px-8">
                    <h2 className="text-xl font-semibold">
                        <span className="text-slate-400">Admin</span> <span className="text-white">Control Center</span>
                    </h2>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-500/20 border-2 border-red-500/50 flex items-center justify-center">
                            <Shield className="w-5 h-5 text-red-400" />
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-medium">{user.fullName}</div>
                            <div className="text-xs text-red-400">Admin</div>
                        </div>
                    </div>
                </header>

                {/* Tabs */}
                <div className="flex gap-1 px-8 pt-6">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-t-xl text-sm font-medium transition-all ${activeTab === tab.id
                                ? "bg-slate-800 text-white border border-white/10 border-b-0"
                                : "text-slate-500 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                            {tab.badge > 0 && (
                                <span className="px-2 py-0.5 bg-amber-500 text-[10px] font-bold rounded-full text-black">{tab.badge}</span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-8 pb-8 bg-slate-800/20">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="w-8 h-8 border-2 border-fuchsia-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <>
                            {/* === OVERVIEW TAB === */}
                            {activeTab === "overview" && (
                                <div className="space-y-8 pt-6">
                                    {/* KPI Cards */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                                        {kpiCards.map((card, idx) => (
                                            <div key={idx} className="bg-slate-800/60 border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-colors group">
                                                <div className="flex items-center justify-between mb-4">
                                                    <h4 className="text-sm text-slate-400 font-medium">{card.label}</h4>
                                                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg`}>
                                                        <card.icon className="w-5 h-5 text-white" />
                                                    </div>
                                                </div>
                                                <div className="text-3xl font-bold text-white mb-1 group-hover:scale-105 transition-transform origin-left">
                                                    {card.value}
                                                </div>
                                                <p className="text-xs text-slate-500">{card.sub}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Charts */}
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        {/* Signups Chart */}
                                        <div className="bg-slate-800/60 border border-white/5 rounded-2xl p-6">
                                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                                <UserCheck className="w-5 h-5 text-cyan-400" /> New Signups per Month
                                            </h3>
                                            {stats?.signupsChart?.length > 0 ? (
                                                <ResponsiveContainer width="100%" height={280}>
                                                    <LineChart data={stats.signupsChart}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                                        <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                                                        <YAxis stroke="#64748b" fontSize={12} />
                                                        <Tooltip
                                                            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                                                        />
                                                        <Line type="monotone" dataKey="signups" stroke="#06b6d4" strokeWidth={3} dot={{ r: 5, fill: '#06b6d4' }} />
                                                    </LineChart>
                                                </ResponsiveContainer>
                                            ) : (
                                                <div className="h-64 flex items-center justify-center text-slate-500">No signup data yet</div>
                                            )}
                                        </div>

                                        {/* Revenue Chart */}
                                        <div className="bg-slate-800/60 border border-white/5 rounded-2xl p-6">
                                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                                <DollarSign className="w-5 h-5 text-emerald-400" /> Revenue per Month
                                            </h3>
                                            {stats?.revenueChart?.length > 0 ? (
                                                <ResponsiveContainer width="100%" height={280}>
                                                    <BarChart data={stats.revenueChart}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                                        <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                                                        <YAxis stroke="#64748b" fontSize={12} />
                                                        <Tooltip
                                                            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                                                            formatter={(value) => [`₹${value}`, 'Revenue']}
                                                        />
                                                        <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            ) : (
                                                <div className="h-64 flex items-center justify-center text-slate-500">No revenue data yet</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* === TEACHER REQUESTS TAB === */}
                            {activeTab === "tutorRequests" && (
                                <div className="pt-6 space-y-5">
                                    <h3 className="text-lg font-semibold text-slate-200">Pending Teacher Approvals</h3>

                                    {pendingTutorsCount === 0 ? (
                                        <div className="bg-slate-800/60 border border-white/5 rounded-2xl p-12 text-center">
                                            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                                            <p className="text-slate-400 font-medium">All caught up! No pending teacher registrations.</p>
                                        </div>
                                    ) : (
                                        <div className="grid gap-4">
                                            {users.filter(u => u.role === 'tutor' && !u.isVerified).map(tutor => (
                                                <div key={tutor._id} className="bg-slate-800/60 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row gap-5 items-start md:items-center hover:border-fuchsia-500/20 transition-colors">
                                                    {/* Avatar */}
                                                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/10 flex-shrink-0">
                                                        <img
                                                            src={tutor.avatar || `https://ui-avatars.com/api/?name=${tutor.fullName}&background=random`}
                                                            alt={tutor.fullName}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>

                                                    {/* Details */}
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="text-lg font-semibold text-white truncate">{tutor.fullName}</h4>
                                                        <p className="text-sm text-slate-400 mt-1">{tutor.email} • {tutor.mobile}</p>
                                                        
                                                        {tutor.interests && tutor.interests.length > 0 && (
                                                            <div className="flex flex-wrap gap-2 mt-3">
                                                                {tutor.interests.map((skill, idx) => (
                                                                    <span key={idx} className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs font-medium text-slate-300">
                                                                        {skill}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex gap-2 flex-shrink-0 mt-4 md:mt-0">
                                                        <button
                                                            onClick={() => toggleVerify(tutor._id)}
                                                            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:shadow-lg hover:shadow-fuchsia-900/40 text-white text-sm font-medium transition-all"
                                                        >
                                                            <UserCheck className="w-4 h-4" /> Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteUser(tutor._id)}
                                                            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 text-sm font-medium transition-colors"
                                                        >
                                                            <XCircle className="w-4 h-4" /> Reject
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* === MANAGE MENTORS TAB === */}
                            {activeTab === "mentors" && (
                                <div className="pt-6 space-y-6">
                                    <div className="flex justify-between items-center bg-slate-800/60 border border-white/5 p-6 rounded-2xl">
                                        <div>
                                            <h3 className="text-lg font-semibold text-slate-200">Verified Mentors</h3>
                                            <p className="text-sm text-slate-400 mt-1">Manage platform tutors and send broadcasts.</p>
                                        </div>
                                        <button 
                                            onClick={() => setShowBroadcastModal(true)}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-fuchsia-900/20"
                                        >
                                            <Bell className="w-4 h-4" /> Message All
                                        </button>
                                    </div>

                                    {/* Mentors Table */}
                                    <div className="bg-slate-800/60 border border-white/5 rounded-2xl overflow-hidden">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-white/5">
                                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Mentor</th>
                                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
                                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                                                    <th className="text-right px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {users.filter(u => u.role === 'tutor' && u.isVerified).map(u => (
                                                    <tr key={u._id} className={`hover:bg-white/5 transition-colors ${u.isBanned ? 'opacity-60' : ''}`}>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <img
                                                                    src={u.avatar || `https://ui-avatars.com/api/?name=${u.fullName}&background=random`}
                                                                    alt={u.fullName}
                                                                    className="w-10 h-10 rounded-full object-cover border border-white/10"
                                                                />
                                                                <div>
                                                                    <div className="font-medium text-sm text-white">{u.fullName}</div>
                                                                    <div className="text-xs text-slate-500">{u.mobile}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-slate-400">{u.email}</td>
                                                        <td className="px-6 py-4">
                                                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${u.isBanned
                                                                ? 'bg-red-500/20 text-red-400'
                                                                : 'bg-emerald-500/20 text-emerald-400'
                                                                }`}>
                                                                {u.isBanned ? 'Blocked' : 'Active'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-right flex flex-col gap-2 items-end">
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    onClick={() => toggleBan(u._id)}
                                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${u.isBanned
                                                                        ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                                                                        : 'bg-amber-500/20 text-amber-500 hover:bg-amber-500/30'
                                                                        }`}
                                                                >
                                                                    {u.isBanned ? <ShieldOff className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
                                                                    {u.isBanned ? 'Unblock' : 'Block'}
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteUser(u._id)}
                                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600/20 hover:bg-red-500/30 text-red-400 transition-all"
                                                                >
                                                                    <XCircle className="w-3.5 h-3.5" /> Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {users.filter(u => u.role === 'tutor' && u.isVerified).length === 0 && (
                                            <div className="py-12 text-center text-slate-500">No verified mentors found.</div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* === USERS TAB === */}
                            {activeTab === "users" && (
                                <div className="pt-6 space-y-6">
                                    {/* Search */}
                                    <div className="relative max-w-md">
                                        <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                                        <input
                                            type="text"
                                            placeholder="Search users by name or email..."
                                            value={userSearch}
                                            onChange={(e) => { setUserSearch(e.target.value); fetchUsers(e.target.value); }}
                                            className="w-full bg-slate-800/60 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-fuchsia-500/50 transition-all"
                                        />
                                    </div>

                                    {/* Users Table */}
                                    <div className="bg-slate-800/60 border border-white/5 rounded-2xl overflow-hidden">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-white/5">
                                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">User</th>
                                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
                                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Role</th>
                                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                                                    <th className="text-right px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {users.filter(u => u.role === 'student').map(u => (
                                                    <tr key={u._id} className={`hover:bg-white/5 transition-colors ${u.isBanned ? 'opacity-60' : ''}`}>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <img
                                                                    src={u.avatar || `https://ui-avatars.com/api/?name=${u.fullName}&background=random`}
                                                                    alt={u.fullName}
                                                                    className="w-9 h-9 rounded-full object-cover border border-white/10"
                                                                />
                                                                <span className="font-medium text-sm">{u.fullName}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-slate-400">{u.email}</td>
                                                        <td className="px-6 py-4">
                                                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${u.role === 'tutor'
                                                                ? 'bg-violet-500/20 text-violet-300'
                                                                : 'bg-cyan-500/20 text-cyan-300'
                                                                }`}>
                                                                {u.role}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex inline-flex text-center flex-col gap-1 ${u.isBanned
                                                                ? 'bg-red-500/20 text-red-400'
                                                                : 'bg-emerald-500/20 text-emerald-400'
                                                                }`}>
                                                                {u.isBanned ? 'Banned' : 'Active'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-right flex flex-col gap-2 items-end">
                                                            <div className="flex items-center gap-2">
                                                                {u.role === 'tutor' && !u.isVerified && (
                                                                    <button
                                                                        onClick={() => toggleVerify(u._id)}
                                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-fuchsia-500/20 text-fuchsia-400 hover:bg-fuchsia-500/30 transition-all"
                                                                    >
                                                                        <UserCheck className="w-3.5 h-3.5" /> Verify
                                                                    </button>
                                                                )}
                                                                <button
                                                                    onClick={() => toggleBan(u._id)}
                                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${u.isBanned
                                                                        ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                                                                        : 'bg-amber-500/20 text-amber-500 hover:bg-amber-500/30'
                                                                        }`}
                                                                >
                                                                    {u.isBanned ? <ShieldOff className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
                                                                    {u.isBanned ? 'Unban' : 'Ban'}
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteUser(u._id)}
                                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-500 text-white transition-all shadow-lg shadow-red-900/20"
                                                                >
                                                                    <XCircle className="w-3.5 h-3.5" /> Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {users.length === 0 && (
                                            <div className="py-12 text-center text-slate-500">No users found</div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* === APPROVALS TAB === */}
                            {activeTab === "approvals" && (
                                <div className="pt-6 space-y-5">
                                    <h3 className="text-lg font-semibold text-slate-200">Course Approval Queue</h3>

                                    {pendingCourses.length === 0 ? (
                                        <div className="bg-slate-800/60 border border-white/5 rounded-2xl p-12 text-center">
                                            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                                            <p className="text-slate-400 font-medium">All caught up! No courses pending review.</p>
                                        </div>
                                    ) : (
                                        <div className="grid gap-4">
                                            {pendingCourses.map(course => (
                                                <div key={course._id} className="bg-slate-800/60 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row gap-5 items-start md:items-center hover:border-amber-500/20 transition-colors">
                                                    {/* Thumbnail */}
                                                    <div className="w-full md:w-40 h-24 rounded-xl overflow-hidden bg-slate-700/50 flex-shrink-0">
                                                        {course.thumbnail ? (
                                                            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-slate-500">
                                                                <BookOpen className="w-8 h-8" />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Details */}
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="text-base font-semibold text-white truncate">{course.title}</h4>
                                                        <p className="text-sm text-slate-400 mt-1 line-clamp-2">{course.description}</p>
                                                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                                                            <span>By: <strong className="text-slate-300">{course.mentor?.fullName}</strong></span>
                                                            <span>₹{course.price}</span>
                                                            <span>{course.modules?.length || 0} modules</span>
                                                            <span className="text-amber-400">{course.category}</span>
                                                        </div>
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex gap-2 flex-shrink-0">
                                                        <button
                                                            onClick={() => handleCourseAction(course._id, "approve")}
                                                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium transition-colors"
                                                        >
                                                            <CheckCircle className="w-4 h-4" /> Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleCourseAction(course._id, "reject")}
                                                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 text-sm font-medium transition-colors"
                                                        >
                                                            <XCircle className="w-4 h-4" /> Reject
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* === COURSES TAB === */}
                            {activeTab === "courses" && (
                                <div className="pt-6 space-y-5">
                                    <h3 className="text-lg font-semibold text-slate-200">All Courses</h3>
                                    <div className="grid gap-4">
                                        {courses.map(course => (
                                            <div key={course._id} className="bg-slate-800/60 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row gap-5 items-start md:items-center hover:border-amber-500/20 transition-colors">
                                                {/* Thumbnail */}
                                                <div className="w-full md:w-32 h-20 rounded-xl overflow-hidden bg-slate-700/50 flex-shrink-0">
                                                    {course.thumbnail ? (
                                                        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-slate-500">
                                                            <BookOpen className="w-6 h-6" />
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Details */}
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-base font-semibold text-white truncate">{course.title}</h4>
                                                    <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                                                        <span>Mentor: <strong className="text-slate-300">{course.mentor?.fullName || "Removed User"}</strong></span>
                                                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${course.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>{course.status}</span>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex gap-2 flex-shrink-0">
                                                    <button
                                                        onClick={() => handleDeleteCourse(course._id)}
                                                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors shadow-lg shadow-red-900/20"
                                                    >
                                                        <XCircle className="w-4 h-4" /> Delete
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {courses.length === 0 && (
                                        <div className="py-12 text-center text-slate-500">No courses found</div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>

            {/* Broadcast Modal */}
            {showBroadcastModal && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-slate-800 border border-white/10 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative">
                        <div className="p-6 border-b border-white/5 flex justify-between items-center">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <Bell className="w-5 h-5 text-fuchsia-400" />
                                Announce to Mentors
                            </h3>
                            <button onClick={() => setShowBroadcastModal(false)} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/5 transition-colors">
                                <XCircle className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleBroadcast} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Subject / Title</label>
                                <input 
                                    type="text" 
                                    required 
                                    placeholder="e.g. Platform update, upcoming webinar..."
                                    value={broadcastData.title}
                                    onChange={e => setBroadcastData(prev => ({...prev, title: e.target.value}))}
                                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:border-fuchsia-500 focus:outline-none focus:ring-1 focus:ring-fuchsia-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Message</label>
                                <textarea 
                                    required 
                                    rows="4"
                                    placeholder="Type your message to all mentors..."
                                    value={broadcastData.message}
                                    onChange={e => setBroadcastData(prev => ({...prev, message: e.target.value}))}
                                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:border-fuchsia-500 focus:outline-none focus:ring-1 focus:ring-fuchsia-500 transition-all resize-none"
                                />
                            </div>
                            <div className="pt-2 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowBroadcastModal(false)}
                                    className="flex-1 py-3 bg-slate-700/50 hover:bg-slate-700 text-white rounded-xl font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={broadcasting}
                                    className="flex-1 py-3 bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:to-pink-500 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {broadcasting ? "Sending..." : "Send Announcement"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
