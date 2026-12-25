import { useState, useEffect, useCallback } from "react";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const SECTION_SCHEMAS = {
  schedule: [
    { key: "day", label: "Day", type: "text" },
    { key: "title", label: "Title", type: "text" },
    { key: "details", label: "Details", type: "textarea" },
  ],
  agenda: [
    { key: "title", label: "Title", type: "text" },
    { key: "details", label: "Details", type: "textarea" },
  ],
  sponsors: [
    { key: "name", label: "Name", type: "text" },
    { key: "details", label: "Details", type: "text" },
    { key: "photo_url", label: "Logo URL", type: "text" },
  ],
  technical_coordinators: [
    { key: "name", label: "Name", type: "text" },
    { key: "role", label: "Role", type: "text" },
    { key: "phone", label: "Phone", type: "text" },
    { key: "email", label: "Email", type: "text" },
    { key: "photo_url", label: "Photo URL", type: "text" },
  ],
  conveners: [
    { key: "name", label: "Name", type: "text" },
    { key: "role", label: "Role", type: "text" },
    { key: "photo_url", label: "Photo URL", type: "text" },
  ],
  faqs: [
    { key: "question", label: "Question", type: "text" },
    { key: "answer", label: "Answer", type: "textarea" },
  ],
};

// Original Section Editor for Website Data (Legacy/Aggregated)
const SectionEditor = ({ sectionName, items, onRefresh, token }) => {
  const schema = SECTION_SCHEMAS[sectionName];
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const initialData = {};
    schema.forEach((field) => (initialData[field.key] = ""));
    setFormData(initialData);
  }, [schema]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    const editData = {};
    schema.forEach((field) => (editData[field.key] = item[field.key] || ""));
    setFormData(editData);
  };

  const handleCancel = () => {
    setEditingId(null);
    const initialData = {};
    schema.forEach((field) => (initialData[field.key] = ""));
    setFormData(initialData);
  };

  const handleSubmit = async () => {
    const endpoint = editingId
      ? `${API_BASE}/website-data/section/update`
      : `${API_BASE}/website-data/section/create`;

    const payload = {
      section: sectionName,
      item: formData,
    };
    if (editingId) payload.id = editingId;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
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
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ section: sectionName, id }),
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
      <h3 className="text-2xl text-[#a9e93f] mb-6 capitalize font-['Press_Start_2P'] border-b-2 border-[#a9e93f] pb-2">
        {sectionName.replace("_", " ")}
      </h3>

      {/* Form */}
      <div className="bg-[#0b0b1e] border border-[#5c6eea] p-6 mb-8 shadow-[4px_4px_0_#5c6eea]">
        <h4 className="text-white mb-4 text-xl">
          {editingId ? "Edit Item" : "Add New Item"}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {schema.map((field) => (
            <div
              key={field.key}
              className={field.type === "textarea" ? "md:col-span-2" : ""}
            >
              <label className="block text-[#a9e93f] mb-2 text-sm uppercase">
                {field.label}
              </label>
              {field.type === "textarea" ? (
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
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-[#ce4df0] text-white hover:bg-[#b035d0] transition-colors"
          >
            {editingId ? "Update" : "Add"}
          </button>
          {editingId && (
            <button
              onClick={handleCancel}
              className="px-6 py-2 bg-gray-600 text-white hover:bg-gray-500 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 gap-4">
        {items?.map((item) => (
          <div
            key={item._id}
            className="bg-[#1a1a1a] p-4 border-l-4 border-[#a9e93f] flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
          >
            <div className="flex-1">
              {schema.map((field) => (
                <div key={field.key} className="mb-1">
                  <span className="text-gray-400 text-sm mr-2">
                    {field.label}:
                  </span>
                  <span className="text-white">{item[field.key]}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(item)}
                className="px-4 py-2 border border-[#5c6eea] text-[#5c6eea] hover:bg-[#5c6eea] hover:text-white transition-colors text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(item._id)}
                className="px-4 py-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// New Generic REST Section Editor
const RestSectionEditor = ({ title, endpoint, schema, token }) => {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const onRefresh = () => setRefreshTrigger((prev) => prev + 1);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await fetch(`${API_BASE}/${endpoint}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) setItems(Array.isArray(data.data) ? data.data : []);
        else console.error(data.message || `Unable to load ${title}`);
      } catch (err) {
        console.error(`Unable to load ${title}:`, err);
      }
    };
    fetchItems();
  }, [endpoint, token, refreshTrigger, title]);

  useEffect(() => {
    const initialData = {};
    schema.forEach((field) => (initialData[field.key] = ""));
    setFormData(initialData);
  }, [schema]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    const editData = {};
    schema.forEach((field) => {
      if (field.type === "array-lines") {
        editData[field.key] = Array.isArray(item[field.key])
          ? item[field.key].join("\n")
          : item[field.key] || "";
      } else {
        editData[field.key] = item[field.key] || "";
      }
    });
    setFormData(editData);
  };

  const handleCancel = () => {
    setEditingId(null);
    const initialData = {};
    schema.forEach((field) => (initialData[field.key] = ""));
    setFormData(initialData);
  };

  const handleSubmit = async () => {
    const url = editingId
      ? `${API_BASE}/${endpoint}/${editingId}`
      : `${API_BASE}/${endpoint}`;

    const method = editingId ? "PUT" : "POST";

    // Process data
    const payload = { ...formData };
    schema.forEach((field) => {
      if (
        field.type === "array-lines" &&
        typeof payload[field.key] === "string"
      ) {
        payload[field.key] = payload[field.key]
          .split("\n")
          .filter((line) => line.trim() !== "");
      }
    });

    try {
      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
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
      const res = await fetch(`${API_BASE}/${endpoint}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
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
      <h3 className="text-2xl text-[#a9e93f] mb-6 capitalize font-['Press_Start_2P'] border-b-2 border-[#a9e93f] pb-2">
        {title}
      </h3>

      {/* Form */}
      <div className="bg-[#0b0b1e] border border-[#5c6eea] p-6 mb-8 shadow-[4px_4px_0_#5c6eea]">
        <h4 className="text-white mb-4 text-xl">
          {editingId ? "Edit Item" : "Add New Item"}
        </h4>
        <div className="grid grid-cols-1 gap-4 mb-4">
          {schema.map((field) => (
            <div key={field.key}>
              <label className="block text-[#a9e93f] mb-2 text-sm uppercase">
                {field.label}
              </label>
              {field.type === "textarea" || field.type === "array-lines" ? (
                <textarea
                  name={field.key}
                  value={formData[field.key] || ""}
                  onChange={handleChange}
                  className="w-full bg-[#1a1a1a] text-white p-3 border border-[#5c6eea] focus:border-[#ce4df0] outline-none h-24"
                  placeholder={
                    field.type === "array-lines"
                      ? "Enter each item on a new line"
                      : ""
                  }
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
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-[#ce4df0] text-white hover:bg-[#b035d0] transition-colors"
          >
            {editingId ? "Update" : "Add"}
          </button>
          {editingId && (
            <button
              onClick={handleCancel}
              className="px-6 py-2 bg-gray-600 text-white hover:bg-gray-500 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 gap-4">
        {items?.map((item) => (
          <div
            key={item._id}
            className="bg-[#1a1a1a] p-4 border-l-4 border-[#a9e93f] flex flex-col justify-between gap-4"
          >
            <div className="flex-1">
              {schema.map((field) => (
                <div key={field.key} className="mb-2">
                  <span className="text-gray-400 text-sm mr-2 block uppercase text-xs">
                    {field.label}:
                  </span>
                  <div className="text-white">
                    {field.type === "array-lines" &&
                    Array.isArray(item[field.key]) ? (
                      <ul className="list-disc pl-5">
                        {item[field.key].map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    ) : (
                      item[field.key]
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(item)}
                className="px-4 py-2 border border-[#5c6eea] text-[#5c6eea] hover:bg-[#5c6eea] hover:text-white transition-colors text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(item._id)}
                className="px-4 py-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const PROBLEM_COLLECTIONS = [1, 2];

// Problem Statement Editor
const ProblemStatementEditor = ({ token }) => {
  const [data, setData] = useState({ 1: null, 2: null });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refresh = () => setRefreshTrigger((prev) => prev + 1);

  useEffect(() => {
    PROBLEM_COLLECTIONS.forEach(async (num) => {
      try {
        const res = await fetch(`${API_BASE}/problem-statements/${num}`);
        const json = await res.json();
        if (json.success) setData((prev) => ({ ...prev, [num]: json.data }));
      } catch (err) {
        console.error(err);
      }
    });
  }, [refreshTrigger]);

  const updateTheme = async (num, currentData) => {
    const newTheme = prompt("Enter new theme:", currentData?.theme || "");
    if (newTheme === null) return;

    try {
      const res = await fetch(`${API_BASE}/problem-statements/${num}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          theme: newTheme,
          ps: currentData?.ps || [],
        }),
      });
      if ((await res.json()).success) refresh();
    } catch (err) {
      alert("Error updating theme");
    }
  };

  const addProblem = async (num) => {
    const title = prompt("Problem Title:");
    if (!title) return;
    const details = prompt("Problem Details:");
    if (!details) return;

    try {
      const res = await fetch(
        `${API_BASE}/problem-statements/${num}/problems`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title, details }),
        },
      );
      if ((await res.json()).success) refresh();
    } catch (err) {
      alert("Error adding problem");
    }
  };

  const updateProblem = async (num, index, oldProblem) => {
    const title = prompt("New Title:", oldProblem.title);
    if (title === null) return;
    const details = prompt("New Details:", oldProblem.details);
    if (details === null) return;

    try {
      const res = await fetch(
        `${API_BASE}/problem-statements/${num}/problems/${index}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title, details }),
        },
      );
      if ((await res.json()).success) refresh();
    } catch (err) {
      alert("Error updating problem");
    }
  };

  const deleteProblem = async (num, index) => {
    if (!confirm("Delete this problem?")) return;
    try {
      const res = await fetch(
        `${API_BASE}/problem-statements/${num}/problems/${index}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if ((await res.json()).success) refresh();
    } catch (err) {
      alert("Error deleting problem");
    }
  };

  return (
    <div className="mb-12">
      <h3 className="text-2xl text-[#a9e93f] mb-6 font-['Press_Start_2P'] border-b-2 border-[#a9e93f] pb-2">
        Problem Statements
      </h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {PROBLEM_COLLECTIONS.map((num) => (
          <div
            key={num}
            className="bg-[#0b0b1e] border border-[#5c6eea] p-4 shadow-[4px_4px_0_#5c6eea]"
          >
            <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
              <h4 className="text-xl text-[#ce4df0]">Set {num}</h4>
              <button
                onClick={() => updateTheme(num, data[num])}
                className="text-sm text-[#a9e93f] hover:underline"
              >
                Edit Theme
              </button>
            </div>

            <div className="mb-4">
              <span className="text-gray-400 text-sm">Theme: </span>
              <span className="text-white text-lg block">
                {data[num]?.theme || "No Theme Set"}
              </span>
            </div>

            <div className="space-y-4 mb-4">
              {data[num]?.ps?.map((p, idx) => (
                <div
                  key={idx}
                  className="bg-[#1a1a1a] p-3 border-l-2 border-[#ce4df0]"
                >
                  <div className="flex justify-between items-start">
                    <h5 className="text-[#a9e93f] font-bold">{p.title}</h5>
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateProblem(num, idx, p)}
                        className="text-xs text-[#5c6eea]"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteProblem(num, idx)}
                        className="text-xs text-red-500"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm mt-1">{p.details}</p>
                </div>
              ))}
              {(!data[num]?.ps || data[num].ps.length === 0) && (
                <p className="text-gray-500 italic">No problems yet.</p>
              )}
            </div>

            <button
              onClick={() => addProblem(num)}
              className="w-full py-2 bg-[#5c6eea] text-white hover:bg-[#4a5bc4] transition-colors text-sm"
            >
              + Add Problem
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const SupportWorkspace = ({ token, adminUser }) => {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");
  const [priority, setPriority] = useState("normal");
  const [status, setStatus] = useState("open");
  const [assigneeId, setAssigneeId] = useState("");
  const [agents, setAgents] = useState([]);
  const [showAgentPassword, setShowAgentPassword] = useState(false);
  const [agentForm, setAgentForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "support_agent",
  });
  const [agentNotice, setAgentNotice] = useState("");
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState("");

  const role = adminUser?.role || "admin";
  const canAssign = role === "admin";

  const loadTickets = async () => {
    setLoadingTickets(true);
    setError("");
    try {
      const query =
        filter === "all"
          ? ""
          : filter === "available"
            ? "?availability=available"
            : `?status=${encodeURIComponent(filter)}`;
      const response = await fetch(
        `${API_BASE}/support-tickets/staff${query}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load support tickets.");
      }
      setTickets(result.data || []);
      if (selectedTicket) {
        const refreshed = (result.data || []).find(
          (item) => item._id === selectedTicket._id,
        );
        if (refreshed) setSelectedTicket(refreshed);
      }
    } catch (err) {
      setError(err.message || "Unable to load support tickets.");
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // Refresh when status filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, token]);

  const openTicket = async (ticketId) => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `${API_BASE}/support-tickets/staff/${ticketId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Unable to open ticket.");
      setSelectedTicket(result.data);
      setStatus(result.data.status || "open");
      setPriority(result.data.priority || "normal");
      setAssigneeId(result.data.assigned_to || "");
    } catch (err) {
      setError(err.message || "Unable to open ticket.");
    } finally {
      setBusy(false);
    }
  };

  const sendReply = async (event) => {
    event.preventDefault();
    if (!reply.trim() || !selectedTicket) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `${API_BASE}/support-tickets/staff/${selectedTicket._id}/replies`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: reply.trim() }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Reply could not be sent.");
      setSelectedTicket(result.data);
      setReply("");
      await loadTickets();
    } catch (err) {
      setError(err.message || "Reply could not be sent.");
    } finally {
      setBusy(false);
    }
  };

  const saveTicket = async () => {
    if (!selectedTicket) return;
    const payload = { status, priority };
    if (canAssign) payload.assigned_to = assigneeId.trim() || null;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `${API_BASE}/support-tickets/staff/${selectedTicket._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Ticket update failed.");
      setSelectedTicket(result.data);
      await loadTickets();
    } catch (err) {
      setError(err.message || "Ticket update failed.");
    } finally {
      setBusy(false);
    }
  };

  const addInternalNote = async () => {
    const message = window.prompt(
      "Enter an internal note (only support staff can see it):",
    );
    if (!message?.trim() || !selectedTicket) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `${API_BASE}/support-tickets/staff/${selectedTicket._id}/notes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: message.trim() }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Internal note could not be saved.");
      await openTicket(selectedTicket._id);
    } catch (err) {
      setError(err.message || "Internal note could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  const loadAgents = async () => {
    try {
      const response = await fetch(`${API_BASE}/admin/support-users`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (response.ok && result.success) setAgents(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to load support agents.");
    }
  };

  useEffect(() => {
    if (role === "admin" || role === "support_manager") loadAgents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, role]);

  const createAgent = async (event) => {
    event.preventDefault();
    setError("");
    setAgentNotice("");
    setShowAgentPassword(false);
    try {
      const response = await fetch(`${API_BASE}/admin/support-users/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(agentForm),
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Could not create support account.");
      setAgentNotice(
        "Support account created. Share the login URL and temporary password securely with the agent.",
      );
      setAgentForm({
        name: "",
        email: "",
        password: "",
        role: "support_agent",
      });
      await loadAgents();
    } catch (err) {
      setError(err.message || "Could not create support account.");
    }
  };

  const updateAgentStatus = async (agent, status) => {
    try {
      const response = await fetch(
        `${API_BASE}/admin/support-users/${agent._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Could not update agent.");
      await loadAgents();
    } catch (err) {
      setError(err.message || "Could not update agent.");
    }
  };

  const changeAgentPassword = async (event) => {
    event.preventDefault();
    setError("");
    setPasswordNotice("");
    try {
      const response = await fetch(
        `${API_BASE}/admin/support-auth/change-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(passwordForm),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Password update failed.");
      setPasswordNotice(
        "Password updated. Sign out and sign in again using your new password.",
      );
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setError(err.message || "Password update failed.");
    }
  };

  const claimTicket = async () => {
    if (!selectedTicket) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `${API_BASE}/support-tickets/staff/${selectedTicket._id}/claim`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Could not claim ticket.");
      setSelectedTicket(result.data);
      setStatus(result.data.status || "in_progress");
      await loadTickets();
    } catch (err) {
      setError(err.message || "Could not claim ticket.");
    } finally {
      setBusy(false);
    }
  };

  const pretty = (value) =>
    String(value || "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  const dateText = (value) => (value ? new Date(value).toLocaleString() : "—");

  return (
    <section className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <div>
          <p className="text-[#a9e93f] text-sm tracking-widest uppercase">
            CodeBug Helpdesk
          </p>
          <h2 className="text-2xl md:text-3xl text-white font-['Press_Start_2P'] mt-3">
            Support Tickets
          </h2>
          <p className="text-gray-400 mt-3">
            Signed in as{" "}
            {adminUser?.name || adminUser?.email || "Support Staff"} ·{" "}
            {pretty(role)}
          </p>
        </div>
        <button
          onClick={loadTickets}
          className="px-5 py-3 border border-[#a9e93f] text-[#a9e93f] hover:bg-[#a9e93f] hover:text-black"
          disabled={loadingTickets}
        >
          {loadingTickets ? "REFRESHING..." : "REFRESH TICKETS"}
        </button>
      </div>

      {error && (
        <div className="mb-5 p-3 border border-red-500 text-red-300 bg-red-950/30">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-5">
        {(role === "support_agent"
          ? [
              "all",
              "available",
              "open",
              "in_progress",
              "awaiting_response",
              "resolved",
              "closed",
            ]
          : [
              "all",
              "open",
              "in_progress",
              "awaiting_response",
              "resolved",
              "closed",
            ]
        ).map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-3 py-2 border text-sm ${filter === item ? "bg-[#a9e93f] text-black border-[#a9e93f]" : "border-gray-700 text-gray-300 hover:border-[#a9e93f]"}`}
          >
            {pretty(item)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.5fr)] gap-5">
        <div className="space-y-3">
          <div className="flex justify-between text-gray-400 text-sm px-1">
            <span>{tickets.length} ticket(s)</span>
            <span>Newest activity first</span>
          </div>
          {loadingTickets && (
            <p className="text-gray-400 p-4">Loading tickets...</p>
          )}
          {!loadingTickets && tickets.length === 0 && (
            <div className="border border-gray-800 bg-[#0b0b1e] p-6 text-gray-400">
              No tickets found for this filter.
            </div>
          )}
          {tickets.map((ticket) => (
            <button
              key={ticket._id}
              onClick={() => openTicket(ticket._id)}
              className={`w-full text-left p-4 border bg-[#0b0b1e] transition-colors ${selectedTicket?._id === ticket._id ? "border-[#a9e93f]" : "border-gray-800 hover:border-[#5c6eea]"}`}
            >
              <div className="flex justify-between gap-3 mb-2">
                <span className="text-[#a9e93f] text-xs">
                  {ticket.ticket_number || ticket._id}
                </span>
                <span className="text-xs text-gray-400">
                  {pretty(ticket.status)}
                </span>
              </div>
              <h3 className="text-white font-semibold">{ticket.subject}</h3>
              <p className="text-gray-400 text-sm mt-2">
                {ticket.team_name || "Team"} ·{" "}
                {ticket.creator_name ||
                  ticket.leader_name ||
                  ticket.creator_email ||
                  ticket.leader_email ||
                  "Team member"}
              </p>
              <div className="flex flex-wrap justify-between gap-2 mt-3 text-xs text-gray-500">
                <span>{pretty(ticket.priority)} priority</span>
                <span>{dateText(ticket.updated_at)}</span>
              </div>
              <p className="mt-2 text-xs text-[#ce4df0]">
                Assigned: {ticket.assigned_name || "Available for agents"}
              </p>
            </button>
          ))}
        </div>

        <div className="border border-gray-800 bg-[#0b0b1e] min-h-[480px]">
          {!selectedTicket ? (
            <div className="h-full min-h-[480px] flex items-center justify-center text-center p-8 text-gray-500">
              Select a ticket to view its details and conversation.
            </div>
          ) : (
            <div className="p-4 md:p-6">
              <div className="border-b border-gray-800 pb-4 mb-4">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="text-[#a9e93f] text-xs">
                      {selectedTicket.ticket_number}
                    </p>
                    <h3 className="text-xl md:text-2xl text-white mt-2">
                      {selectedTicket.subject}
                    </h3>
                    <p className="text-gray-400 text-sm mt-2">
                      {selectedTicket.team_name} · Raised by{" "}
                      {selectedTicket.creator_name ||
                        selectedTicket.leader_name}{" "}
                      (
                      {selectedTicket.creator_email ||
                        selectedTicket.leader_email}
                      )
                    </p>
                  </div>
                  <span className="h-fit px-3 py-1 border border-[#5c6eea] text-[#a9e93f] text-xs">
                    {pretty(selectedTicket.category)}
                  </span>
                </div>
                <p className="text-gray-300 whitespace-pre-wrap mt-4">
                  {selectedTicket.description}
                </p>
              </div>

              {role === "support_agent" && !selectedTicket.assigned_to && (
                <div className="mb-5 rounded border border-[#a9e93f]/40 bg-[#a9e93f]/10 p-4">
                  <p className="text-white mb-3">
                    This ticket is available. Claim it to view the private
                    conversation and start resolving it.
                  </p>
                  <button
                    onClick={claimTicket}
                    disabled={busy}
                    className="px-4 py-2 bg-[#a9e93f] text-black font-semibold disabled:opacity-50"
                  >
                    {busy ? "CLAIMING..." : "CLAIM THIS TICKET"}
                  </button>
                </div>
              )}
              {(role !== "support_agent" ||
                selectedTicket.assigned_to ===
                  String(adminUser?._id || adminUser?.id || "")) && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                    <label className="text-gray-400 text-xs">
                      STATUS
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="block w-full mt-2 bg-[#151515] border border-gray-700 text-white p-2"
                      >
                        {[
                          "open",
                          "in_progress",
                          "awaiting_response",
                          "resolved",
                          "closed",
                        ].map((v) => (
                          <option key={v} value={v}>
                            {pretty(v)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-gray-400 text-xs">
                      PRIORITY
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="block w-full mt-2 bg-[#151515] border border-gray-700 text-white p-2"
                      >
                        {["low", "normal", "high", "urgent"].map((v) => (
                          <option key={v} value={v}>
                            {pretty(v)}
                          </option>
                        ))}
                      </select>
                    </label>
                    {canAssign && (
                      <label className="text-gray-400 text-xs">
                        ASSIGNED SUPPORT AGENT
                        <select
                          value={assigneeId}
                          onChange={(e) => setAssigneeId(e.target.value)}
                          className="block w-full mt-2 bg-[#151515] border border-gray-700 text-white p-2"
                        >
                          <option value="">Unassigned / Return to queue</option>
                          {agents
                            .filter((agent) => agent.status !== "inactive")
                            .map((agent) => (
                              <option key={agent._id} value={agent._id}>
                                {agent.name || agent.email} · {agent.email}
                              </option>
                            ))}
                        </select>
                      </label>
                    )}
                  </div>
                </>
              )}
              {(role !== "support_agent" ||
                selectedTicket.assigned_to ===
                  String(adminUser?._id || adminUser?.id || "")) && (
                <div className="flex flex-wrap gap-2 mb-5">
                  <button
                    onClick={saveTicket}
                    disabled={busy}
                    className="px-4 py-2 bg-[#5c6eea] text-white hover:bg-[#4a5bc4] disabled:opacity-50"
                  >
                    Save ticket changes
                  </button>
                  <button
                    onClick={addInternalNote}
                    disabled={busy}
                    className="px-4 py-2 border border-[#ce4df0] text-[#ce4df0] hover:bg-[#ce4df0] hover:text-black disabled:opacity-50"
                  >
                    Add internal note
                  </button>
                </div>
              )}

              {(role !== "support_agent" ||
                selectedTicket.assigned_to ===
                  String(adminUser?._id || adminUser?.id || "")) && (
                <>
                  <h4 className="text-[#a9e93f] font-semibold mb-3">
                    Conversation & internal notes
                  </h4>
                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 mb-5">
                    {(selectedTicket.messages || []).map((message, index) => (
                      <div
                        key={`${message.created_at || index}-${index}`}
                        className={`p-3 border ${message.internal ? "border-[#ce4df0] bg-[#ce4df0]/10" : "border-gray-800 bg-[#151515]"}`}
                      >
                        <div className="flex flex-wrap justify-between gap-2 text-xs mb-2">
                          <span
                            className={
                              message.internal
                                ? "text-[#ce4df0]"
                                : "text-[#a9e93f]"
                            }
                          >
                            {message.sender_name || pretty(message.sender_role)}{" "}
                            {message.internal ? "· INTERNAL NOTE" : ""}
                          </span>
                          <span className="text-gray-500">
                            {dateText(message.created_at)}
                          </span>
                        </div>
                        <p className="text-gray-200 whitespace-pre-wrap text-sm">
                          {message.body}
                        </p>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={sendReply}
                    className="border-t border-gray-800 pt-4"
                  >
                    <label className="block text-gray-400 text-sm mb-2">
                      Reply to team leader
                    </label>
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      rows={4}
                      maxLength={5000}
                      placeholder="Write your response..."
                      className="w-full bg-[#151515] border border-gray-700 text-white p-3 resize-y"
                    />
                    <div className="flex justify-between items-center gap-3 mt-3">
                      <span className="text-xs text-gray-500">
                        {reply.length}/5000
                      </span>
                      <button
                        type="submit"
                        disabled={busy || !reply.trim()}
                        className="px-5 py-2 bg-[#a9e93f] text-black font-semibold disabled:opacity-50"
                      >
                        {busy ? "PLEASE WAIT..." : "SEND REPLY"}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {role === "admin" && (
        <section className="mt-10 border border-[#ce4df0]/50 bg-[#0b0b1e] p-5">
          <h3 className="text-xl text-white font-['Press_Start_2P'] mb-5">
            Support Agents
          </h3>
          {agentNotice && (
            <p className="mb-4 border border-[#a9e93f]/40 p-3 text-[#a9e93f]">
              {agentNotice}
            </p>
          )}
          <form
            onSubmit={createAgent}
            className="grid gap-3 md:grid-cols-4 mb-6"
          >
            <input
              required
              value={agentForm.name}
              onChange={(e) =>
                setAgentForm({ ...agentForm, name: e.target.value })
              }
              placeholder="Agent name"
              className="bg-black border border-gray-700 p-3 text-white"
            />
            <input
              required
              type="email"
              value={agentForm.email}
              onChange={(e) =>
                setAgentForm({ ...agentForm, email: e.target.value })
              }
              placeholder="Agent email"
              className="bg-black border border-gray-700 p-3 text-white"
            />
            <div className="relative">
              <input
                required
                minLength={8}
                type={showAgentPassword ? "text" : "password"}
                value={agentForm.password}
                onChange={(e) =>
                  setAgentForm({ ...agentForm, password: e.target.value })
                }
                placeholder="Temporary password (8+)"
                className="w-full bg-black border border-gray-700 p-3 pr-16 text-white"
              />

              <button
                type="button"
                onClick={() => setShowAgentPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a9e93f] text-xs font-semibold"
              >
                {showAgentPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </form>
          <p className="text-xs text-gray-500 mb-4">
            Agents sign in at <code>/support-login</code>. Give credentials to
            the agent privately; never share them in a public group.
          </p>
          <div className="space-y-2">
            {agents.map((agent) => (
              <div
                key={agent._id}
                className="flex flex-wrap items-center justify-between gap-3 border border-gray-800 p-3"
              >
                <div>
                  <p className="text-white font-semibold">
                    {agent.name || agent.email}
                  </p>
                  <p className="text-xs text-gray-400">
                    {agent.email} · {agent.role} ·{" "}
                    {
                      tickets.filter(
                        (ticket) => ticket.assigned_to === agent._id,
                      ).length
                    }{" "}
                    ticket(s) in current view
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs ${agent.status === "inactive" ? "text-red-300" : "text-[#a9e93f]"}`}
                  >
                    {agent.status || "active"}
                  </span>
                  <button
                    onClick={() =>
                      updateAgentStatus(
                        agent,
                        agent.status === "inactive" ? "active" : "inactive",
                      )
                    }
                    className="border border-gray-600 px-3 py-2 text-xs text-white"
                  >
                    {agent.status === "inactive" ? "ACTIVATE" : "DEACTIVATE"}
                  </button>
                </div>
              </div>
            ))}
            {agents.length === 0 && (
              <p className="text-gray-500 text-sm">
                No support accounts created yet.
              </p>
            )}
          </div>
        </section>
      )}

      {role === "support_agent" && (
        <section className="mt-8 max-w-2xl border border-gray-800 bg-[#0b0b1e] p-5">
          <h3 className="text-white text-lg font-semibold mb-4">
            Account Security · Change Password
          </h3>

          {passwordNotice && (
            <p className="text-[#a9e93f] text-sm mb-3">{passwordNotice}</p>
          )}

          <form
            onSubmit={changeAgentPassword}
            className="grid gap-3 sm:grid-cols-2"
          >
            {/* Current Password */}
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                required
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    currentPassword: e.target.value,
                  })
                }
                placeholder="Current password"
                className="w-full bg-black border border-gray-700 p-3 pr-16 text-white"
              />

              <button
                type="button"
                onClick={() => setShowCurrentPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a9e93f] text-xs font-semibold"
              >
                {showCurrentPassword ? "HIDE" : "SHOW"}
              </button>
            </div>

            {/* New Password */}
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                required
                minLength={8}
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: e.target.value,
                  })
                }
                placeholder="New password (8+ characters)"
                className="w-full bg-black border border-gray-700 p-3 pr-16 text-white"
              />

              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a9e93f] text-xs font-semibold"
              >
                {showNewPassword ? "HIDE" : "SHOW"}
              </button>
            </div>

            <button
              type="submit"
              className="sm:col-span-2 bg-[#5c6eea] p-3 text-white font-semibold"
            >
              UPDATE PASSWORD
            </button>
          </form>
        </section>
      )}
    </section>
  );
};

const Login = ({ onLogin }) => {
  const [showAgentPassword, setShowAgentPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const isSupportLogin = window.location.pathname === "/support-login";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        const user = data.data.admin;
        if (isSupportLogin && user.role !== "support_agent") {
          setError("This login page is reserved for support agents.");
          return;
        }
        if (!isSupportLogin && user.role !== "admin") {
          setError(
            "Support agents must use the separate Support Agent Login page.",
          );
          return;
        }
        onLogin(data.data.token, user);
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const requestPasswordReset = async (event) => {
    event.preventDefault();
    setError("");
    setResetNotice("");
    try {
      const response = await fetch(
        `${API_BASE}/admin/support-auth/request-reset`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: resetEmail.trim() }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Could not request reset.");
      setResetNotice(result.message);
    } catch (err) {
      setError(err.message || "Could not request password reset.");
    }
  };

  const completePasswordReset = async (event) => {
    event.preventDefault();
    setError("");
    setResetNotice("");
    try {
      const response = await fetch(
        `${API_BASE}/admin/support-auth/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: resetEmail.trim(),
            code: resetCode.trim(),
            password: resetPassword,
          }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || "Password reset failed.");
      setResetNotice("Password reset successfully. Return to login.");
      setResetMode(false);
      setPassword("");
      setResetCode("");
      setResetPassword("");
    } catch (err) {
      setError(err.message || "Password reset failed.");
    }
  };

  return (
    <div className="min-h-screen bg-[#030402] flex items-center justify-center p-4 font-['VT323']">
      <div className="w-full max-w-md bg-[#0b0b1e] border-2 border-[#ce4df0] p-8 shadow-[8px_8px_0_#ce4df0]">
        <h2 className="text-3xl text-center text-white mb-8 font-['Press_Start_2P'] text-[#ce4df0]">
          {isSupportLogin ? "Support Agent Login" : "Admin Login"}
        </h2>
        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 mb-4 text-center">
            {error}
          </div>
        )}
        {resetNotice && (
          <div className="mb-4 border border-[#a9e93f]/40 p-3 text-[#a9e93f] text-sm">
            {resetNotice}
          </div>
        )}
        {resetMode ? (
          <div className="space-y-5">
            <form onSubmit={requestPasswordReset} className="space-y-3">
              <label className="block text-[#a9e93f] text-xs">
                Support agent email
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="mt-2 w-full bg-[#1a1a1a] text-white p-3 border border-[#5c6eea]"
                />
              </label>
              <button className="w-full py-3 bg-[#5c6eea] text-white">
                SEND RESET CODE
              </button>
            </form>
            <form onSubmit={completePasswordReset} className="space-y-3">
              <input
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={resetCode}
                onChange={(e) =>
                  setResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="6-digit email code"
                className="w-full bg-[#1a1a1a] text-white p-3 border border-[#5c6eea]"
              />
              <input
                required
                minLength={8}
                type="password"
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                placeholder="New password (8+ characters)"
                className="w-full bg-[#1a1a1a] text-white p-3 border border-[#5c6eea]"
              />
              <button className="w-full py-3 bg-[#a9e93f] text-black font-bold">
                RESET PASSWORD
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                setResetMode(false);
                setError("");
              }}
              className="w-full text-sm text-gray-400 hover:text-white"
            >
              Back to login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[#a9e93f] mb-2 font-['Press_Start_2P'] text-xs">
                Email
              </label>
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
              <label className="block text-[#a9e93f] mb-2 font-['Press_Start_2P'] text-xs">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full bg-[#e8efff] text-black border border-[#a9e93f] p-3 pr-16 focus:border-[#a9e93f] outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a9e93f] text-xs font-semibold"
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#5c6eea] text-white font-['Press_Start_2P'] text-sm hover:bg-[#4a5bc4] transition-colors disabled:opacity-50"
            >
              {loading ? "AUTHENTICATING..." : "LOGIN >"}
            </button>
            {isSupportLogin && (
              <button
                type="button"
                onClick={() => {
                  setResetMode(true);
                  setResetEmail(email);
                  setError("");
                }}
                className="w-full text-sm text-gray-400 hover:text-[#a9e93f]"
              >
                Forgot password?
              </button>
            )}
            <a
              href={isSupportLogin ? "/" : "/support-login"}
              className="block text-center text-sm text-gray-400 hover:text-[#a9e93f]"
            >
              {isSupportLogin ? "Admin login" : "Support agent login"}
            </a>
          </form>
        )}
      </div>
    </div>
  );
};

const toIndiaDateTimeInput = (value) => {
  if (!value) return "";
  // Keep older dd/mm/yyyy records usable; the previous countdown treated
  // date-only values as 10:00 AM India time.
  const legacyDate = String(value).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (legacyDate) {
    return `${legacyDate[3]}-${legacyDate[2].padStart(2, "0")}-${legacyDate[1].padStart(2, "0")}T10:00`;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
};

const App = () => {
  const [token, setToken] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState("teams");
  const [teams, setTeams] = useState([]);
  const [websiteData, setWebsiteData] = useState({});
  const [loading, setLoading] = useState(false);

  // Website Details State
  const [detailsForm, setDetailsForm] = useState({
    title: "",
    short_details: "",
    date_time: "",
  });

  useEffect(() => {
    const storedToken = localStorage.getItem("adminToken");
    const storedUser = localStorage.getItem("adminUser");
    if (storedToken && storedUser) {
      try {
        const user = JSON.parse(storedUser);
        const supportPath = window.location.pathname === "/support-login";
        const roleMatchesPath = supportPath
          ? user.role === "support_agent"
          : user.role === "admin";
        if (roleMatchesPath) {
          setToken(storedToken);
          setAdminUser(user);
          setActiveTab(user.role === "admin" ? "teams" : "support");
        } else {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("adminUser");
        }
      } catch {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
      }
    }
  }, []);

  const handleLogin = (newToken, user) => {
    setToken(newToken);
    setAdminUser(user);
    setActiveTab(user?.role === "admin" ? "teams" : "support");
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
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setTeams(data.data);
      else if (res.status === 401) handleLogout(); // Session expired
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token, handleLogout]);

  const fetchWebsiteData = useCallback(async () => {
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/website-data/get`, {
        method: "POST",
      });

      const data = await res.json();

      if (data.success) {
        // Keep saved website information available
        // for the other dynamic section editors and General Info form.
        setWebsiteData(data.data);
        setDetailsForm({
          title: data.data.title || "",
          short_details: data.data.short_details || "",
          date_time: toIndiaDateTimeInput(data.data.date_time),
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    if (activeTab === "teams") fetchTeams();
    else if (activeTab === "content") fetchWebsiteData();
  }, [activeTab, token, fetchTeams, fetchWebsiteData]);

  const handleDetailsUpdate = async () => {
    try {
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      // Update existing website details
      let res = await fetch(`${API_BASE}/website-data/update`, {
        method: "POST",
        headers,
        body: JSON.stringify(detailsForm),
      });

      let data = await res.json();

      // Create website details if they don't exist
      if (
        !data.success &&
        (res.status === 404 ||
          data.message?.toLowerCase().includes("not found"))
      ) {
        res = await fetch(`${API_BASE}/website-data/create`, {
          method: "POST",
          headers,
          body: JSON.stringify(detailsForm),
        });

        data = await res.json();
      }

      if (data.success) {
        // Refresh website data and other sections
        await fetchWebsiteData();

        // Keep the saved values visible in the form after refreshing.
        alert(
          "Event date and team registration deadline updated successfully!",
        );
      } else {
        alert("Error: " + (data.message || "Save failed"));
      }
    } catch (err) {
      console.error("Website details error:", err);
      alert("Network error while saving website details.");
    }
  };

  const handleDeleteTeam = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this team? This action cannot be undone.",
      )
    )
      return;

    try {
      const res = await fetch(`${API_BASE}/team/delete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        // alert("Team deleted successfully"); // Optional: less intrusive UX is often better
        fetchTeams();
      } else {
        alert("Error: " + data.message);
      }
    } catch (err) {
      alert("Network error");
    }
  };

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  if (adminUser?.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#030402] p-4 md:p-8 mt-20 font-['VT323']">
        <div className="flex justify-between items-center mb-8 gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-white font-['Press_Start_2P'] text-[#ce4df0]">
            Support Workspace
          </h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 border border-red-500 text-red-400"
          >
            LOGOUT
          </button>
        </div>
        <SupportWorkspace token={token} adminUser={adminUser} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030402] p-4 md:p-8 mt-20 font-['VT323']">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white font-['Press_Start_2P'] text-[#ce4df0]">
          Admin Dashboard
        </h1>
        <div className="flex gap-4">
          <button
            onClick={() => {
              if (!teams.length) return alert("No teams to export");

              // CSV Header
              const headers = [
                "Team Name",
                "College",
                "Leader Name",
                "Leader Email",
                "Leader Phone",
                "Member 2 Name",
                "Member 2 Email",
                "Member 2 Phone",
                "Member 3 Name",
                "Member 3 Email",
                "Member 3 Phone",
                "Member 4 Name",
                "Member 4 Email",
                "Member 4 Phone",
              ];

              // CSV Rows
              const rows = teams.map((team) =>
                [
                  team.team_name,
                  team.college_name,
                  team.leader?.name,
                  team.leader?.email,
                  team.leader?.phone,
                  team.member2?.name,
                  team.member2?.email,
                  team.member2?.phone,
                  team.member3?.name,
                  team.member3?.email,
                  team.member3?.phone,
                  team.member4?.name,
                  team.member4?.email,
                  team.member4?.phone,
                ]
                  .map(
                    (field) => `"${String(field ?? "").replace(/"/g, '""')}"`,
                  )
                  .join(","),
              );

              // Combine and Download
              const csvContent =
                "data:text/csv;charset=utf-8," +
                [headers.join(","), ...rows].join("\n");
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute("download", "registered_teams.csv");
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="px-4 py-2 border border-[#a9e93f] text-[#a9e93f] hover:bg-[#a9e93f] hover:text-black font-['Press_Start_2P'] text-xs transition-colors"
          >
            EXPORT CSV
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white font-['Press_Start_2P'] text-xs transition-colors"
          >
            LOGOUT
          </button>
        </div>
      </div>

      <div className="flex justify-center flex-wrap gap-4 mb-8">
        <button
          onClick={() => setActiveTab("teams")}
          className={`px-6 py-3 border-2 ${activeTab === "teams" ? "bg-[#5c6eea] border-white text-white shadow-[4px_4px_0_white]" : "bg-black border-[#5c6eea] text-[#5c6eea]"} font-['Press_Start_2P'] text-xs transition-all`}
        >
          Registered Teams
        </button>
        <button
          onClick={() => setActiveTab("content")}
          className={`px-6 py-3 border-2 ${activeTab === "content" ? "bg-[#a9e93f] border-white text-black shadow-[4px_4px_0_white]" : "bg-black border-[#a9e93f] text-[#a9e93f]"} font-['Press_Start_2P'] text-xs transition-all`}
        >
          Website Content
        </button>
        <button
          onClick={() => setActiveTab("support")}
          className={`px-6 py-3 border-2 ${activeTab === "support" ? "bg-[#ce4df0] border-white text-white shadow-[4px_4px_0_white]" : "bg-black border-[#ce4df0] text-[#ce4df0]"} font-['Press_Start_2P'] text-xs transition-all`}
        >
          Support Tickets
        </button>
      </div>

      {loading && (
        <div className="text-center text-white text-2xl animate-pulse">
          Loading...
        </div>
      )}

      {!loading && activeTab === "teams" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {teams.map((team) => (
            <div
              key={team._id}
              className="bg-[#0b0b1e] border-2 border-[#5c6eea] p-6 shadow-[8px_8px_0_#5c6eea] flex flex-col gap-4 relative overflow-hidden group hover:border-[#a9e93f] hover:shadow-[8px_8px_0_#a9e93f] transition-all"
            >
              {/* Header */}
              <div className="border-b border-gray-700 pb-4">
                <h3
                  className="text-2xl text-white font-['Press_Start_2P'] mb-2 truncate"
                  title={team.team_name}
                >
                  {team.team_name}
                </h3>
                <p className="text-[#a9e93f] text-sm break-words">
                  {team.college_name}
                </p>
              </div>

              {/* Leader */}
              <div className="bg-[#1a1a1a] p-3 border-l-4 border-[#ce4df0]">
                <h4 className="text-[#ce4df0] text-xs font-bold uppercase mb-2">
                  Team Leader
                </h4>
                <p className="text-white font-bold">
                  {team.leader?.name || "—"}
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  {team.leader?.email || "—"}
                </p>
                <p className="text-gray-400 text-xs">
                  {team.leader?.phone || "—"}
                </p>
              </div>

              {/* Members */}
              <div className="space-y-3 flex-1">
                {[team.member2, team.member3, team.member4]
                  .filter((m) => m && m.name)
                  .map((member, idx) => (
                    <div
                      key={idx}
                      className="bg-[#1a1a1a] p-3 border-l-4 border-[#5c6eea]"
                    >
                      <h4 className="text-[#5c6eea] text-xs font-bold uppercase mb-1">
                        Member {idx + 2}
                      </h4>
                      <p className="text-white text-sm">{member.name}</p>
                      <p className="text-gray-400 text-xs mt-1">
                        {member.email}
                      </p>
                      <p className="text-gray-400 text-xs">{member.phone}</p>
                    </div>
                  ))}
                {[team.member2, team.member3, team.member4].filter(
                  (m) => m && m.name,
                ).length === 0 && (
                  <p className="text-gray-500 text-xs italic text-center py-2">
                    No other members
                  </p>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex justify-between items-center mt-2 border-t border-gray-700 pt-4">
                <span className="text-xs text-gray-500">
                  ID: {String(team._id || "").slice(-6) || "—"}
                </span>
                <button
                  onClick={() => handleDeleteTeam(team._id)}
                  className="px-3 py-1 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white text-xs font-['Press_Start_2P'] transition-colors"
                >
                  DELETE
                </button>
              </div>
            </div>
          ))}
          {teams.length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-12">
              No teams registered yet.
            </div>
          )}
        </div>
      )}

      {activeTab === "support" && (
        <SupportWorkspace token={token} adminUser={adminUser} />
      )}

      {!loading && activeTab === "content" && (
        <div className="max-w-5xl mx-auto space-y-16">
          {/* General Details */}
          <div className="bg-[#0b0b1e] border-2 border-white p-6 shadow-[8px_8px_0_white]">
            <h3 className="text-2xl text-white mb-6 font-['Press_Start_2P']">
              General Info
            </h3>
            <div className="grid gap-4">
              <div>
                <label className="text-[#a9e93f]">Event Title</label>
                <input
                  value={detailsForm.title}
                  onChange={(e) =>
                    setDetailsForm({ ...detailsForm, title: e.target.value })
                  }
                  className="w-full bg-[#1a1a1a] text-white p-3 border border-gray-600 mt-2"
                />
              </div>
              <div>
                <label className="text-[#a9e93f]">Short Details</label>
                <textarea
                  value={detailsForm.short_details}
                  onChange={(e) =>
                    setDetailsForm({
                      ...detailsForm,
                      short_details: e.target.value,
                    })
                  }
                  className="w-full bg-[#1a1a1a] text-white p-3 border border-gray-600 mt-2"
                />
              </div>
              <div>
                <label className="text-[#a9e93f]">
                  Event Date & Time (India Standard Time)
                </label>
                <input
                  type="datetime-local"
                  value={detailsForm.date_time}
                  onChange={(e) =>
                    setDetailsForm({
                      ...detailsForm,
                      date_time: e.target.value,
                    })
                  }
                  className="w-full bg-[#1a1a1a] text-white p-3 border border-gray-600 mt-2"
                  required
                />
                <p className="text-white/60 text-xs mt-2">
                  This single date and time controls the homepage countdown and
                  the team registration deadline. Team editing locks
                  automatically when it is reached.
                </p>
              </div>
              <button
                onClick={handleDetailsUpdate}
                className="bg-[#5c6eea] text-white px-6 py-2 w-fit font-bold hover:bg-[#4a5bc4]"
              >
                Update General Info
              </button>
            </div>
          </div>

          {/* NEW SECTIONS */}

          <RestSectionEditor
            title="About Us"
            endpoint="about-us"
            token={token}
            schema={[
              { key: "title", label: "Title", type: "text" },
              { key: "details", label: "Details", type: "textarea" },
              { key: "url", label: "URL (optional)", type: "text" },
            ]}
          />

          <RestSectionEditor
            title="Events"
            endpoint="events"
            token={token}
            schema={[
              { key: "title", label: "Title", type: "text" },
              {
                key: "details",
                label: "Details (one per line)",
                type: "array-lines",
              },
              { key: "url", label: "URL (optional)", type: "text" },
            ]}
          />

          <RestSectionEditor
            title="Guidelines"
            endpoint="guidelines"
            token={token}
            schema={[
              { key: "title", label: "Title", type: "text" },
              {
                key: "details",
                label: "Details (one per line)",
                type: "array-lines",
              },
            ]}
          />

          <ProblemStatementEditor token={token} />

          {/* EXISTING DYNAMIC SECTIONS */}
          {Object.keys(SECTION_SCHEMAS).map((section) => (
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

export default App;
