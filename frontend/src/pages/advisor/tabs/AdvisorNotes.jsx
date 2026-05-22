// src/pages/advisor/tabs/AdvisorNotes.jsx
// Tab 3 — Advisor Notes & Student History
// Props: { studentId: string }

import {useState} from "react";
import {
  advisorNotes as initialNotes,
  advisorProfile,
} from "../../../data/advisorMockData";

const TAG_META = {
  academic: {
    label: "Academic",
    color: "bg-blue-500/15 border-blue-500/40 text-blue-400",
  },
  meeting: {
    label: "Meeting",
    color: "bg-purple-500/15 border-purple-500/40 text-purple-400",
  },
  warning: {
    label: "Warning",
    color: "bg-red-500/15 border-red-500/40 text-red-400",
  },
  followup: {
    label: "Follow-up",
    color: "bg-yellow-500/15 border-yellow-500/40 text-yellow-400",
  },
  general: {
    label: "General",
    color: "bg-[#1e2740] border-[#2a3a55] text-[#8a9bb8]",
  },
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdvisorNotes({studentId}) {
  const [notes, setNotes] = useState(initialNotes[studentId] ?? []);
  const [filterTag, setFilterTag] = useState("all");
  const [text, setText] = useState("");
  const [tag, setTag] = useState("general");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const filtered =
    filterTag === "all" ? notes : notes.filter((n) => n.tag === filterTag);

  const handleAdd = () => {
    if (!text.trim()) return;
    const newNote = {
      id: `NOTE-${Date.now()}`,
      text: text.trim(),
      tag,
      createdAt: new Date().toISOString(),
      author: advisorProfile.name,
    };
    setNotes((prev) => [newNote, ...prev]);
    setText("");
    setTag("general");
  };

  const handleEdit = (id) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? {...n, text: editText} : n)),
    );
    setEditId(null);
    setEditText("");
  };

  const handleDelete = (id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-5">
      {/* Compose new note */}
      <div className="bg-[#111827] border border-[#1e2740] rounded-xl p-5">
        <h3 className="text-white font-semibold text-sm mb-3">Add Note</h3>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write your note about this student..."
          rows={3}
          className="w-full bg-[#0f1623] border border-[#2a3045] rounded-lg px-3 py-2 text-white text-sm placeholder-[#3d4f6b] resize-none focus:outline-none focus:border-blue-500 transition-colors"
        />
        <div className="flex items-center justify-between mt-3 flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[#6b7a99] text-xs">Tag:</span>
            {Object.entries(TAG_META).map(([k, v]) => (
              <button
                key={k}
                onClick={() => setTag(k)}
                className={`text-xs px-3 py-1 rounded-full border transition-all ${
                  tag === k
                    ? v.color + " ring-1 ring-offset-1 ring-offset-[#111827]"
                    : "border-[#1e2740] text-[#6b7a99] hover:border-[#2a3045]"
                }`}>
                {v.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleAdd}
            disabled={!text.trim()}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors">
            Save Note
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[#6b7a99] text-xs">Filter:</span>
        {["all", ...Object.keys(TAG_META)].map((k) => (
          <button
            key={k}
            onClick={() => setFilterTag(k)}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              filterTag === k
                ? "bg-blue-600 border-blue-600 text-white"
                : "border-[#1e2740] text-[#6b7a99] hover:border-[#2a3045] hover:text-white"
            }`}>
            {k === "all" ? "All" : TAG_META[k].label}
          </button>
        ))}
        <span className="text-[#3d4f6b] text-xs ml-auto">
          {filtered.length} note{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Notes list */}
      {filtered.length === 0 ? (
        <div className="text-center py-10 text-[#3d4f6b]">
          <p className="text-3xl mb-2">📝</p>
          <p className="text-sm">No notes yet for this filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((note) => {
            const tm = TAG_META[note.tag] ?? TAG_META.general;
            return (
              <div
                key={note.id}
                className="bg-[#111827] border border-[#1e2740] rounded-xl p-4 hover:border-[#2a3045] transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {editId === note.id ? (
                      <div className="space-y-2">
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          rows={3}
                          className="w-full bg-[#0f1623] border border-blue-500 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(note.id)}
                            className="text-xs px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-500">
                            Save
                          </button>
                          <button
                            onClick={() => setEditId(null)}
                            className="text-xs px-3 py-1 border border-[#2a3045] text-[#6b7a99] rounded-lg hover:text-white">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[#c5cfe8] text-sm leading-relaxed">
                        {note.text}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-2">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tm.color}`}>
                        {tm.label}
                      </span>
                      <span className="text-[#3d4f6b] text-xs">
                        {note.author}
                      </span>
                      <span className="text-[#3d4f6b] text-xs">·</span>
                      <span className="text-[#3d4f6b] text-xs">
                        {formatDate(note.createdAt)} at{" "}
                        {formatTime(note.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  {editId !== note.id && (
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditId(note.id);
                          setEditText(note.text);
                        }}
                        className="p-1.5 text-[#6b7a99] hover:text-blue-400 rounded transition-colors"
                        title="Edit">
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      {deleteConfirm === note.id ? (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleDelete(note.id)}
                            className="text-[10px] px-2 py-1 bg-red-600 text-white rounded">
                            Yes
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="text-[10px] px-2 py-1 border border-[#2a3045] text-[#6b7a99] rounded">
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(note.id)}
                          className="p-1.5 text-[#6b7a99] hover:text-red-400 rounded transition-colors"
                          title="Delete">
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
