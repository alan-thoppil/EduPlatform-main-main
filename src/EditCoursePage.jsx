import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ChevronLeft, Plus, Trash2, Upload, Save, Video } from "lucide-react";
import API_URL from "./config";

const EditCoursePage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("userInfo") || "{}");

    const [course, setCourse] = useState({
        title: "",
        description: "",
        category: "",
        price: 0,
        thumbnail: "",
        modules: []
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingMaterial, setUploadingMaterial] = useState(false);
    const [generatingQuiz, setGeneratingQuiz] = useState({ active: false, moduleIdx: null, videoIdx: null });
    const [uploadingVideo, setUploadingVideo] = useState({ active: false, mIdx: null, vIdx: null });

    const handleVideoUpload = async (e, mIdx, vIdx) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadingVideo({ active: true, mIdx, vIdx });
        const formData = new FormData();
        formData.append("file", file);
        try {
            const res = await fetch(`${API_URL}/upload`, {
                method: "POST",
                headers: { Authorization: `Bearer ${user.token}` },
                body: formData
            });
            if (res.ok) {
                const data = await res.json();
                handleVideoChange(mIdx, vIdx, "url", data.url);
            } else {
                alert("Video upload failed.");
            }
        } catch (error) {
            console.error("Upload error", error);
            alert("Error uploading video.");
        } finally {
            setUploadingVideo({ active: false, mIdx: null, vIdx: null });
        }
    };

    const handleMaterialUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadingMaterial(true);
        const formData = new FormData();
        formData.append("file", file);
        try {
            const res = await fetch(`${API_URL}/upload`, {
                method: "POST",
                headers: { Authorization: `Bearer ${user.token}` },
                body: formData
            });
            if (res.ok) {
                const data = await res.json();
                setCourse(prev => ({
                    ...prev,
                    materials: [...(prev.materials || []), { title: data.name, url: data.url }]
                }));
            } else {
                alert("Upload failed.");
            }
        } catch (error) {
            console.error("Upload error", error);
        } finally {
            setUploadingMaterial(false);
        }
    };

    useEffect(() => {
        fetchCourse();
    }, [id]);

    const fetchCourse = async () => {
        try {
            const response = await fetch(`${API_URL}/courses/${id}`);
            if (response.ok) {
                const data = await response.json();
                setCourse(data);
            }
        } catch (error) {
            console.error("Error fetching course", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddModule = () => {
        setCourse(prev => ({
            ...prev,
            modules: [...prev.modules, { title: "", videos: [] }]
        }));
    };

    const handleAddVideo = (moduleIndex) => {
        const updated = [...course.modules];
        updated[moduleIndex].videos.push({ title: "", url: "", duration: "" });
        setCourse(prev => ({ ...prev, modules: updated }));
    };

    const handleModuleChange = (index, field, value) => {
        const updated = [...course.modules];
        updated[index][field] = value;
        setCourse(prev => ({ ...prev, modules: updated }));
    };

    const handleVideoChange = (moduleIndex, videoIndex, field, value) => {
        const updated = [...course.modules];
        updated[moduleIndex].videos[videoIndex][field] = value;
        setCourse(prev => ({ ...prev, modules: updated }));
    };

    const handleRemoveModule = (index) => {
        setCourse(prev => ({
            ...prev,
            modules: prev.modules.filter((_, i) => i !== index)
        }));
    };

    const handleRemoveVideo = (moduleIndex, videoIndex) => {
        const updated = [...course.modules];
        updated[moduleIndex].videos = updated[moduleIndex].videos.filter((_, i) => i !== videoIndex);
        setCourse(prev => ({ ...prev, modules: updated }));
    };

    const handleSave = async () => {
        setSaving(true);
        
        // Frontend validation for missing video file uploads
        for (let m = 0; m < course.modules.length; m++) {
            for (let v = 0; v < course.modules[m].videos.length; v++) {
                if (!course.modules[m].videos[v].url) {
                    alert(`Validation Error: Please click 'Upload Local Video File' for Module ${m + 1}, Video ${v + 1}. You must wait until it says 'Uploaded ✓' before saving!`);
                    setSaving(false);
                    return;
                }
            }
        }

        try {
            const response = await fetch(`${API_URL}/courses/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    'Authorization': `Bearer ${user.token}`
                },
                body: JSON.stringify(course)
            });
            if (response.ok) {
                alert("Course updated successfully!");
                navigate("/my-courses");
            } else {
                alert("Failed to update course");
            }
        } catch (error) {
            console.error("Error saving course", error);
        } finally {
            setSaving(false);
        }
    };

    const handleGenerateQuiz = async (moduleIndex, videoIndex) => {
        const video = course.modules[moduleIndex].videos[videoIndex];
        if (!video.title) {
            alert("Please enter a video title first so the AI knows what to generate the quiz about!");
            return;
        }

        const countSelect = document.getElementById(`quiz-count-${moduleIndex}-${videoIndex}`);
        const numQuestions = countSelect ? parseInt(countSelect.value) : 3;

        setGeneratingQuiz({ active: true, moduleIdx: moduleIndex, videoIdx: videoIndex });
        try {
            const res = await fetch(`${API_URL}/ai/generate-quiz`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${user.token}`
                },
                body: JSON.stringify({ 
                    topic: video.title,
                    context: `Course Title: ${course.title}. Description: ${course.description}. Category: ${course.category}.`,
                    numQuestions: numQuestions
                })
            });

            if (res.ok) {
                const data = await res.json();
                handleVideoChange(moduleIndex, videoIndex, "quiz", data.quiz);
                alert("Quiz generated successfully!");
            } else {
                const err = await res.json();
                alert(err.message || "Failed to generate quiz");
            }
        } catch (e) {
            console.error(e);
            alert("Error generating quiz");
        } finally {
            setGeneratingQuiz({ active: false, moduleIdx: null, videoIdx: null });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
                <p className="text-slate-500">Loading course...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans p-8">
            <header className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <Link to="/my-courses" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition">
                        <ChevronLeft className="w-5 h-5 text-slate-400" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 to-pink-400">
                            Edit Course
                        </h1>
                        <p className="text-slate-400">Update course content and modules</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-fuchsia-600 hover:bg-fuchsia-500 rounded-xl font-bold transition-colors disabled:opacity-50"
                >
                    <Save className="w-5 h-5" /> {saving ? "Saving..." : "Save Changes"}
                </button>
            </header>

            {/* Course Details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-6 space-y-4">
                        <h2 className="font-bold text-lg mb-4">Course Details</h2>
                        <div>
                            <label className="block text-sm text-slate-400 mb-2">Title</label>
                            <input
                                type="text"
                                value={course.title}
                                onChange={(e) => setCourse(prev => ({ ...prev, title: e.target.value }))}
                                className="w-full bg-slate-700/50 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-fuchsia-500/50"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-2">Description</label>
                            <textarea
                                value={course.description}
                                onChange={(e) => setCourse(prev => ({ ...prev, description: e.target.value }))}
                                rows={4}
                                className="w-full bg-slate-700/50 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-fuchsia-500/50 resize-none"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Category</label>
                                <input
                                    type="text"
                                    value={course.category}
                                    onChange={(e) => setCourse(prev => ({ ...prev, category: e.target.value }))}
                                    className="w-full bg-slate-700/50 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-fuchsia-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Price (₹)</label>
                                <input
                                    type="number"
                                    value={course.price}
                                    onChange={(e) => setCourse(prev => ({ ...prev, price: Number(e.target.value) }))}
                                    className="w-full bg-slate-700/50 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-fuchsia-500/50"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-6">
                        <h2 className="font-bold text-lg mb-4">Thumbnail</h2>
                        <div className="aspect-video rounded-xl overflow-hidden bg-slate-700/50 mb-4">
                            <img
                                src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"}
                                alt="Thumbnail"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <input
                            type="text"
                            placeholder="Thumbnail URL"
                            value={course.thumbnail}
                            onChange={(e) => setCourse(prev => ({ ...prev, thumbnail: e.target.value }))}
                            className="w-full bg-slate-700/50 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-fuchsia-500/50"
                        />
                        <p className="text-xs text-slate-500 mt-2">* Bunny.net integration coming soon</p>
                    </div>
                </div>
            </div>

            {/* Materials */}
            <div className="bg-slate-800/50 border border-white/10 rounded-2xl p-6 mb-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-fuchsia-400">Study Materials</h2>
                </div>
                <div className="space-y-4">
                    {course.materials?.map((mat, i) => (
                        <div key={i} className="flex justify-between items-center bg-slate-900 border border-white/10 p-3 rounded-xl">
                            <span className="text-sm font-medium">{mat.title}</span>
                            <button type="button" onClick={() => setCourse(prev => ({...prev, materials: prev.materials.filter((_, idx)=>idx!==i)}))} className="text-red-500 hover:text-red-400">
                                <Trash2 className="w-4 h-4"/>
                            </button>
                        </div>
                    ))}
                    <div className="flex items-center gap-3">
                        <input type="file" id="materialUpload" className="hidden" onChange={handleMaterialUpload} />
                        <label htmlFor="materialUpload" className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/10 transition text-sm">
                            <Upload className="w-4 h-4" /> {uploadingMaterial ? "Uploading..." : "Upload PDF/Video"}
                        </label>
                    </div>
                </div>
            </div>

            {/* Modules */}
            <div className="bg-slate-800/40 border border-white/5 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="font-bold text-lg">Modules & Videos</h2>
                    <button
                        onClick={handleAddModule}
                        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-medium transition-colors"
                    >
                        <Plus className="w-4 h-4" /> Add Module
                    </button>
                </div>

                {course.modules?.length === 0 ? (
                    <div className="text-center text-slate-500 py-12">
                        <Video className="w-12 h-12 mx-auto mb-4 opacity-30" />
                        <p>No modules yet. Click "Add Module" to get started.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {course.modules?.map((module, mIdx) => (
                            <div key={mIdx} className="bg-slate-700/30 border border-white/5 rounded-xl p-4">
                                <div className="flex items-center gap-4 mb-4">
                                    <span className="text-fuchsia-400 font-bold">Module {mIdx + 1}</span>
                                    <input
                                        type="text"
                                        placeholder="Module Title"
                                        value={module.title}
                                        onChange={(e) => handleModuleChange(mIdx, "title", e.target.value)}
                                        className="flex-1 bg-slate-800/50 border border-white/10 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-fuchsia-500/50"
                                    />
                                    <button
                                        onClick={() => handleRemoveModule(mIdx)}
                                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Videos */}
                                <div className="pl-4 space-y-2">
                                    {module.videos?.map((video, vIdx) => (
                                        <div key={vIdx} className="flex flex-col gap-3 bg-slate-800/30 rounded-lg p-3">
                                            <div className="flex items-center gap-3">
                                                <Video className="w-4 h-4 text-slate-500" />
                                                <input
                                                    type="text"
                                                    placeholder="Video Title"
                                                    value={video.title}
                                                    onChange={(e) => handleVideoChange(mIdx, vIdx, "title", e.target.value)}
                                                    className="flex-1 bg-transparent border-b border-white/10 py-1 text-sm focus:outline-none focus:border-fuchsia-500/50"
                                                />
                                                <div className="flex-1 flex gap-2 items-center">
                                                    {uploadingVideo.active && uploadingVideo.mIdx === mIdx && uploadingVideo.vIdx === vIdx ? (
                                                        <span className="text-xs text-fuchsia-400 animate-pulse bg-white/5 py-1 px-3 rounded-lg border border-white/10">Uploading MP4...</span>
                                                    ) : video.url ? (
                                                        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg px-3 py-1">
                                                            <span className="text-xs font-medium truncate max-w-[150px]">Custom Video Uploaded ✓</span>
                                                            <button onClick={() => handleVideoChange(mIdx, vIdx, "url", "")} className="hover:text-emerald-300 ml-2" title="Remove Video">✕</button>
                                                        </div>
                                                    ) : (
                                                        <label className="cursor-pointer flex items-center gap-2 text-xs font-medium bg-white/5 border border-white/10 hover:bg-white/10 transition-colors px-3 py-1.5 rounded-lg text-slate-300 w-full justify-center">
                                                            <Upload className="w-3 h-3" /> Upload Local Video File
                                                            <input type="file" accept="video/mp4,video/x-m4v,video/*" className="hidden" onChange={(e) => handleVideoUpload(e, mIdx, vIdx)} />
                                                        </label>
                                                    )}
                                                </div>
                                                {generatingQuiz.active && generatingQuiz.moduleIdx === mIdx && generatingQuiz.videoIdx === vIdx ? (
                                                    <span className="text-xs text-amber-400 animate-pulse">Generating...</span>
                                                ) : (
                                                    <div className="flex items-center gap-1">
                                                        <select
                                                            id={`quiz-count-${mIdx}-${vIdx}`}
                                                            className="bg-black/40 border border-white/10 rounded text-[10px] p-1 text-slate-300 outline-none"
                                                            defaultValue="3"
                                                            title="Number of Questions"
                                                        >
                                                            {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} Qs</option>)}
                                                        </select>
                                                        <button
                                                            onClick={() => handleGenerateQuiz(mIdx, vIdx)}
                                                            className={`px-2 py-1 flex items-center gap-1 rounded text-xs transition-colors ${video.quiz?.length > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-fuchsia-500/20 text-fuchsia-400 hover:bg-fuchsia-500/30'}`}
                                                            title={video.quiz?.length > 0 ? "Generate New Quiz" : "Auto-Generate Quiz with AI"}
                                                        >
                                                            {video.quiz?.length > 0 ? "Regenerate" : "AI Quiz"}
                                                        </button>
                                                    </div>
                                                )}
                                                <button
                                                    onClick={() => handleRemoveVideo(mIdx, vIdx)}
                                                    className="p-1 text-red-400 hover:bg-red-500/10 rounded transition-colors"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            </div>
                                            
                                            {/* Quiz Preview for Teachers */}
                                            {video.quiz?.length > 0 && (
                                                <div className="pl-7 pr-2 py-2 border-t border-white/5 space-y-3">
                                                    <div className="text-xs font-bold text-fuchsia-400 uppercase tracking-widest">Quiz Preview</div>
                                                    {video.quiz.map((q, qIdx) => (
                                                        <div key={qIdx} className="text-sm bg-black/20 p-3 rounded-lg border border-white/5">
                                                            <div className="font-medium text-slate-200 mb-2">Q{qIdx + 1}: {q.question}</div>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                                {q.options.map((opt, optIdx) => (
                                                                    <div key={optIdx} className={`text-xs p-2 rounded border ${q.correctAnswer === optIdx ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-slate-800/50 border-white/10 text-slate-400'}`}>
                                                                        {String.fromCharCode(65 + optIdx)}. {opt} {q.correctAnswer === optIdx && '✓'}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => handleAddVideo(mIdx)}
                                        className="flex items-center gap-2 text-xs text-fuchsia-400 hover:text-fuchsia-300 py-2"
                                    >
                                        <Plus className="w-3 h-3" /> Add Video
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default EditCoursePage;
