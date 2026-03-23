import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        setTitle(res.data.title);
        setContent(res.data.content);
      } catch (err) {
        console.error("Failed to fetch post", err);
      }
    };
    fetchPost();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/posts/${id}`, { title, content });
      navigate(`/post/${id}`); // Redirect back to the post view
    } catch (err) {
      alert("Update failed. Check your permissions.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-slate-800 rounded-xl">
      <h1 className="text-2xl font-bold mb-6">Edit Article</h1>
      <form onSubmit={handleUpdate} className="space-y-4">
        <input
          className="w-full p-3 bg-slate-900 border border-slate-700 rounded text-white"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="w-full p-3 bg-slate-900 border border-slate-700 rounded h-40 text-white"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
        <button className="bg-indigo-600 px-6 py-2 rounded font-bold hover:bg-indigo-500">
          Save Changes
        </button>
      </form>
    </div>
  );
};

export default EditPost;
