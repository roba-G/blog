import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const CreatePost = () => {
  const [form, setForm] = useState({ title: "", content: "" });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/posts", form);
      navigate("/");
    } catch (err) {
      alert("Failed to create post. Are you a blogger?");
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-slate-800 p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6">Write a New Post</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Post Title"
          required
          className="w-full p-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          placeholder="Your brilliant thoughts..."
          required
          rows="10"
          className="w-full p-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          onChange={(e) => setForm({ ...form, content: e.target.value })}
        ></textarea>
        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition"
        >
          Publish Post
        </button>
      </form>
    </div>
  );
};

export default CreatePost;
