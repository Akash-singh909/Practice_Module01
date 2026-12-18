import { useState, useEffect, useCallback } from "react";

import { API_BASE_URL as API_BASE } from "../../config/api";

const SECTION_SCHEMAS = {
    schedule: [
        { key: "day", label: "Day", type: "text" },
        { key: "title", label: "Title", type: "text" },
        { key: "details", label: "Details", type: "textarea" }
    ],
    agenda: [
        { key: "title", label: "Title", type: "text" },
        { key: "details", label: "Details", type: "textarea" }
    ],
    sponsors: [
        { key: "name", label: "Name", type: "text" },
        { key: "details", label: "Details", type: "text" },
        { key: "photo_url", label: "Logo URL", type: "text" }
    ],
    technical_coordinators: [
        { key: "name", label: "Name", type: "text" },
        { key: "role", label: "Role", type: "text" },
        { key: "phone", label: "Phone", type: "text" },
        { key: "email", label: "Email", type: "text" },
        { key: "photo_url", label: "Photo URL", type: "text" }
    ],
    conveners: [
        { key: "name", label: "Name", type: "text" },
        { key: "role", label: "Role", type: "text" },
        { key: "photo_url", label: "Photo URL", type: "text" }
    ],

    faqs: [
        { key: "question", label: "Question", type: "text" },
        { key: "answer", label: "Answer", type: "textarea" }
    ]
};

const SectionEditor = ({ sectionName, items, onRefresh, token }) => {
    const schema = SECTION_SCHEMAS[sectionName];
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({});

    // Initialize form with empty values
    useEffect(() => {
        const initialData = {};
        schema.forEach(field => initialData[field.key] = "");
        setFormData(initialData);
    }, [schema]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleEdit = (item) => {
        setEditingId(item._id);
        const editData = {};
        schema.forEach(field => editData[field.key] = item[field.key] || "");
        setFormData(editData);
    };

    const handleCancel = () => {
        setEditingId(null);
        const initialData = {};
        schema.forEach(field => initialData[field.key] = "");
        setFormData(initialData);
    };

    const handleSubmit = async () => {
        const endpoint = editingId
            ? `${API_BASE}/website-data/section/update`
            : `${API_BASE}/website-data/section/create`;

        const payload = {
            section: sectionName,
            item: formData
        };
        if (editingId) payload.id = editingId;

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                onRefresh();
                handleCancel();
            } else {
                alert("Error: " + data.message);
            }
        } catch (err) {
            alert("Network error");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            const res = await fetch(`${API_BASE}/website-data/section/delete`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ section: sectionName, id })
            });
            const data = await res.json();
            if (data.success) {
                onRefresh();
            } else {
                alert("Error: " + data.message);
            }
        } catch (err) {
            alert("Network error");
        }
    };

    return (
        <div className="mb-12">
            <h3 className="text-2xl text-[#a9e93f] mb-6 capitalize font-['Outfit'] border-b-2 border-[#a9e93f] pb-2">
                {sectionName.replace('_', ' ')}
            </h3>

            {/* Form */}
            <div className="bg-[#0b0b1e] border border-[#5c6eea] p-6 mb-8 shadow-[4px_4px_0_#5c6eea]">
                <h4 className="text-white mb-4 text-xl">{editingId ? "Edit Item" : "Add New Item"}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {schema.map(field => (
                        <div key={field.key} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                            <label className="block text-[#a9e93f] mb-2 text-sm uppercase">{field.label}</label>
                            {field.type === 'textarea' ? (
                                <textarea
                                    name={field.key}
                                    value={formData[field.key] || ""}
                                    onChange={handleChange}
                                    className="w-full bg-[#1a1a1a] text-white p-3 border border-[#5c6eea] focus:border-[#ce4df0] outline-none h-24"
                                />
                            ) : (
                                <input
                                    type="text"
                                    name={field.key}
                                    value={formData[field.key] || ""}
                                    onChange={handleChange}
                                    className="w-full bg-[#1a1a1a] text-white p-3 border border-[#5c6eea] focus:border-[#ce4df0] outline-none"
                                />
                            )}
                        </div>
                    ))}
                </div>
                <div className="flex gap-4">
                    <button onClick={handleSubmit} className="px-6 py-2 bg-[#ce4df0] text-white hover:bg-[#b035d0] transition-colors">
                        {editingId ? "Update" : "Add"}
                    </button>
                    {editingId && (
                        <button onClick={handleCancel} className="px-6 py-2 bg-gray-600 text-white hover:bg-gray-500 transition-colors">
                            Cancel
                        </button>
                    )}
                </div>
            </div>

            {/* List */}
            <div className="grid grid-cols-1 gap-4">
                {items?.map(item => (
                    <div key={item._id} className="bg-[#1a1a1a] p-4 border-l-4 border-[#a9e93f] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex-1">
                            {schema.map(field => (
                                <div key={field.key} className="mb-1">
                                    <span className="text-gray-400 text-sm mr-2">{field.label}:</span>
                                    <span className="text-white">{item[field.key]}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => handleEdit(item)} className="px-4 py-2 border border-[#5c6eea] text-[#5c6eea] hover:bg-[#5c6eea] hover:text-white transition-colors text-sm">
                                Edit
                            </button>
                            <button onClick={() => handleDelete(item._id)} className="px-4 py-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors text-sm">
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const Login = ({ onLogin }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${API_BASE}/admin/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (data.success) {
                onLogin(data.data.token, data.data.admin);
            } else {
                setError(data.message || "Login failed");
            }
        } catch (err) {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#030402] flex items-center justify-center p-4 font-['Outfit']">
            <div className="w-full max-w-md bg-[#0b0b1e] border-2 border-[#ce4df0] p-8 shadow-[8px_8px_0_#ce4df0]">
                <h2 className="text-3xl text-center text-white mb-8 font-['Outfit'] text-[#ce4df0]">Admin Login</h2>
                {error && <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 mb-4 text-center">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-[#a9e93f] mb-2 font-['Outfit'] text-xs">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-[#1a1a1a] text-white p-4 border border-[#5c6eea] focus:border-[#a9e93f] outline-none"
                            placeholder="admin@codebug.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-[#a9e93f] mb-2 font-['Outfit'] text-xs">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[#1a1a1a] text-white p-4 border border-[#5c6eea] focus:border-[#a9e93f] outline-none"
                            placeholder="password"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-[#5c6eea] text-white font-['Outfit'] text-sm hover:bg-[#4a5bc4] transition-colors disabled:opacity-50"
                    >
                        {loading ? "AUTHENTICATING..." : "LOGIN >"}
                    </button>
                </form>
            </div>
        </div>
    );
};

const Admin = () => {
    const [token, setToken] = useState(null);
    const [, setAdminUser] = useState(null);
    const [activeTab, setActiveTab] = useState("teams");
    const [teams, setTeams] = useState([]);
    const [websiteData, setWebsiteData] = useState({});
    const [loading, setLoading] = useState(false);

    // Website Details State
    const [detailsForm, setDetailsForm] = useState({
        title: "",
        short_details: "",
        date_time: ""
    });

    useEffect(() => {
        const storedToken = localStorage.getItem("adminToken");
        const storedUser = localStorage.getItem("adminUser");
        if (storedToken) {
            setToken(storedToken);
            if (storedUser) {
                try {
                    setAdminUser(JSON.parse(storedUser));
                } catch {
                    localStorage.removeItem("adminUser");
                }
            }
        }
    }, []);

    const handleLogin = (newToken, user) => {
        setToken(newToken);
        setAdminUser(user);
        localStorage.setItem("adminToken", newToken);
        localStorage.setItem("adminUser", JSON.stringify(user));
    };

    const handleLogout = useCallback(() => {
        setToken(null);
        setAdminUser(null);
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
    }, []);

    const fetchTeams = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/team/get-all`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) setTeams(data.data);
            else if (res.status === 401) handleLogout(); // Session expired
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, [token, handleLogout]);

    const fetchWebsiteData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/website-data/get`, { method: "POST" });
            const data = await res.json();
            if (data.success) {
                setWebsiteData(data.data);
                setDetailsForm({
                    title: data.data.title || "",
                    short_details: data.data.short_details || "",
                    date_time: data.data.date_time || ""
                });
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => {
        if (!token) return;
        if (activeTab === "teams") fetchTeams();
        else fetchWebsiteData();
    }, [activeTab, token, fetchTeams, fetchWebsiteData]);

    const handleDetailsUpdate = async () => {
        try {
            const res = await fetch(`${API_BASE}/website-data/update`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(detailsForm)
            });
            const data = await res.json();
            if (data.success) alert("Website details updated!");
            else alert("Error: " + data.message);
        } catch (err) { alert("Error updating details"); }
    };

    if (!token) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <div className="min-h-screen bg-[#030402] p-4 md:p-8 mt-20 font-['Outfit']">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-white font-['Outfit'] text-[#ce4df0]">
                    Admin Dashboard
                </h1>
                <button
                    onClick={handleLogout}
                    className="px-4 py-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white font-['Outfit'] text-xs transition-colors"
                >
                    LOGOUT
                </button>
            </div>

            <div className="flex justify-center flex-wrap gap-4 mb-8">
                <button
                    onClick={() => setActiveTab("teams")}
                    className={`px-6 py-3 border-2 ${activeTab === "teams" ? "bg-[#5c6eea] border-white text-white shadow-[4px_4px_0_white]" : "bg-black border-[#5c6eea] text-[#5c6eea]"} font-['Outfit'] text-xs transition-all`}
                >
                    Registered Teams
                </button>
                <button
                    onClick={() => setActiveTab("content")}
                    className={`px-6 py-3 border-2 ${activeTab === "content" ? "bg-[#a9e93f] border-white text-black shadow-[4px_4px_0_white]" : "bg-black border-[#a9e93f] text-[#a9e93f]"} font-['Outfit'] text-xs transition-all`}
                >
                    Website Content
                </button>
            </div>

            {loading && <div className="text-center text-white text-2xl animate-pulse">Loading...</div>}

            {!loading && activeTab === "teams" && (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-[#5c6eea] text-xl bg-[#0b0b1e] text-white">
                        <thead>
                            <tr className="bg-[#1a1a1a] text-[#a9e93f]">
                                <th className="border border-[#5c6eea] p-4">Team</th>
                                <th className="border border-[#5c6eea] p-4">Leader</th>
                                <th className="border border-[#5c6eea] p-4">College</th>
                                <th className="border border-[#5c6eea] p-4">Members</th>
                                <th className="border border-[#5c6eea] p-4">Contact</th>
                            </tr>
                        </thead>
                        <tbody>
                            {teams.map((team) => (
                                <tr key={team._id} className="hover:bg-[#2a2a2a]">
                                    <td className="border border-[#5c6eea] p-4">{team.team_name}</td>
                                    <td className="border border-[#5c6eea] p-4">{team.leader.name}</td>
                                    <td className="border border-[#5c6eea] p-4">{team.college_name}</td>
                                    <td className="border border-[#5c6eea] p-4 text-sm">
                                        {[team.member2?.name, team.member3?.name, team.member4?.name].filter(Boolean).join(", ")}
                                    </td>
                                    <td className="border border-[#5c6eea] p-4 text-sm">
                                        {team.leader.phone}<br />{team.leader.email}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {!loading && activeTab === "content" && (
                <div className="max-w-5xl mx-auto">
                    {/* General Details */}
                    <div className="bg-[#0b0b1e] border-2 border-white p-6 mb-12 shadow-[8px_8px_0_white]">
                        <h3 className="text-2xl text-white mb-6 font-['Outfit']">General Info</h3>
                        <div className="grid gap-4">
                            <div>
                                <label className="text-[#a9e93f]">Event Title</label>
                                <input
                                    value={detailsForm.title}
                                    onChange={(e) => setDetailsForm({ ...detailsForm, title: e.target.value })}
                                    className="w-full bg-[#1a1a1a] text-white p-3 border border-gray-600 mt-2"
                                />
                            </div>
                            <div>
                                <label className="text-[#a9e93f]">Short Details</label>
                                <textarea
                                    value={detailsForm.short_details}
                                    onChange={(e) => setDetailsForm({ ...detailsForm, short_details: e.target.value })}
                                    className="w-full bg-[#1a1a1a] text-white p-3 border border-gray-600 mt-2"
                                />
                            </div>
                            <div>
                                <label className="text-[#a9e93f]">Event Date (dd/mm/yyyy)</label>
                                <input
                                    value={detailsForm.date_time}
                                    onChange={(e) => setDetailsForm({ ...detailsForm, date_time: e.target.value })}
                                    className="w-full bg-[#1a1a1a] text-white p-3 border border-gray-600 mt-2"
                                />
                            </div>
                            <button onClick={handleDetailsUpdate} className="bg-[#5c6eea] text-white px-6 py-2 w-fit font-bold hover:bg-[#4a5bc4]">
                                Update General Info
                            </button>
                        </div>
                    </div>

                    {/* Dynamic Sections */}
                    {Object.keys(SECTION_SCHEMAS).map(section => (
                        <SectionEditor
                            key={section}
                            sectionName={section}
                            items={websiteData[section]}
                            onRefresh={fetchWebsiteData}
                            token={token}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Admin;
