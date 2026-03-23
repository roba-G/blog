import { useState, useEffect, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api";
import { AuthContext } from "../context/AuthContext"; // Import context
import { motion, useScroll } from "framer-motion";
import toast from "react-hot-toast"; // Ensure toast is imported

const PostDetail = () => {
  const { scrollYProgress } = useScroll();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext); // Access logged-in user

  // States
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [summary, setSummary] = useState("");
  const [summarizing, setSummarizing] = useState(false);
  const [readingPrefs, setReadingPrefs] = useState({
    theme: "dark",
    font: "font-sans",
  });

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, commentRes] = await Promise.all([
          api.get(`/posts/${id}`),
          api.get(`/posts/${id}/comments`),
        ]);
        setPost(postRes.data);
        setComments(commentRes.data);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load post details");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Actions
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    const loadingToast = toast.loading("Deleting post...");
    try {
      await api.delete(`/posts/${id}`);
      toast.success("Post removed successfully", { id: loadingToast });
      navigate("/");
    } catch (err) {
      toast.error("Could not delete post", { id: loadingToast });
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!user) return toast.error("Please login to comment");
    if (!commentText.trim()) return;

    try {
      await api.post(`/posts/${id}/comments`, { content: commentText });
      toast.success("Comment posted!");
      setCommentText("");
      // Refresh comments
      const res = await api.get(`/posts/${id}/comments`);
      setComments(res.data);
    } catch (err) {
      toast.error("Failed to post comment");
    }
  };

  const generateSummary = () => {
    setSummarizing(true);
    // Logic: In a real app, this hits an OpenAI/Gemini endpoint
    setTimeout(() => {
      const text = post.content.split(" ").slice(0, 40).join(" ") + "...";
      setSummary(text);
      setSummarizing(false);
      toast.success("AI Summary Ready");
    }, 1500);
  };

  if (loading)
    return (
      <div className="text-center mt-20 text-indigo-400 animate-pulse">
        Loading article...
      </div>
    );
  if (!post)
    return (
      <div className="text-center mt-20 text-red-400">Post not found.</div>
    );

  return (
    <div className="max-w-4xl mx-auto px-4 pb-20">
      {/* Reading Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-indigo-500 origin-left z-50"
        style={{ scaleX: scrollYProgress }}
      />

      {/* Navigation & Owner Actions */}
      <div className="flex justify-between items-center mb-6 mt-4">
        <Link to="/" className="text-indigo-400 hover:text-indigo-300">
          ← Back to Feed
        </Link>

        {user?.id === post.author_id && (
          <div className="flex gap-3">
            <button
              onClick={() => navigate(`/edit/${id}`)}
              className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg text-sm transition"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="border border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-4 py-2 rounded-lg text-sm transition"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Reading Experience Wrapper */}
      <div
        className={`p-8 rounded-3xl shadow-2xl transition-all duration-500 ${
          readingPrefs.theme === "dark"
            ? "bg-slate-800 text-slate-100"
            : readingPrefs.theme === "sepia"
              ? "bg-[#f4ecd8] text-[#5b4636]"
              : "bg-white text-slate-900"
        } ${readingPrefs.font}`}
      >
        {/* Preference Toggles */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-700/30 pb-4">
          <button
            onClick={() => setReadingPrefs({ ...readingPrefs, theme: "dark" })}
            className="px-3 py-1 bg-slate-700 rounded-md text-xs"
          >
            Dark
          </button>
          <button
            onClick={() => setReadingPrefs({ ...readingPrefs, theme: "light" })}
            className="px-3 py-1 bg-slate-200 text-black rounded-md text-xs"
          >
            Light
          </button>
          <button
            onClick={() => setReadingPrefs({ ...readingPrefs, theme: "sepia" })}
            className="px-3 py-1 bg-orange-100 text-orange-900 rounded-md text-xs"
          >
            Sepia
          </button>
          <div className="w-px h-4 bg-slate-500 mx-2 self-center"></div>
          <button
            onClick={() =>
              setReadingPrefs({ ...readingPrefs, font: "font-sans" })
            }
            className="px-3 py-1 hover:bg-slate-500/20 rounded-md text-xs"
          >
            Sans
          </button>
          <button
            onClick={() =>
              setReadingPrefs({ ...readingPrefs, font: "font-serif" })
            }
            className="px-3 py-1 hover:bg-slate-500/20 rounded-md text-xs"
          >
            Serif
          </button>
        </div>

        {/* AI Summary Section */}
        <div className="mb-8 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
          <button
            onClick={generateSummary}
            disabled={summarizing}
            className="text-indigo-400 font-bold text-sm flex items-center gap-2 hover:text-indigo-300"
          >
            {summarizing ? "AI is thinking..." : "✨ Generate AI Summary"}
          </button>
          {summary && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-2 text-sm italic opacity-80"
            >
              {summary}
            </motion.p>
          )}
        </div>

        <article
          className="prose prose-lg max-w-none prose-indigo"
          style={{ color: "inherit" }}
        >
          <h1
            className="text-4xl md:text-5xl font-extrabold mb-4"
            style={{ color: "inherit" }}
          >
            {post.title}
          </h1>
          <p className="text-sm opacity-60 mb-8">
            By {post.author_name} •{" "}
            {new Date(post.created_at).toLocaleDateString()}
          </p>
          <div className="whitespace-pre-line leading-relaxed">
            {post.content}
          </div>
        </article>
      </div>

      {/* Feedback Section */}
      <div className="mt-12 border-t border-slate-700 pt-8">
        <h3 className="text-2xl font-bold mb-6 text-indigo-400">
          Reader Feedback
        </h3>

        <form onSubmit={submitComment} className="mb-10">
          <textarea
            className="w-full bg-slate-800 border border-slate-700 p-4 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition"
            placeholder="Write a comment..."
            rows="4"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button
            type="submit"
            className="mt-3 bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-xl font-bold transition shadow-lg shadow-indigo-500/20"
          >
            Post Comment
          </button>
        </form>

        {/* Comments Rendering */}
        <div className="space-y-6">
          {comments.length > 0 ? (
            comments.map((c) => (
              <div
                key={c.id}
                className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-indigo-300">
                    {c.user_name}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(c.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {c.content}
                </p>
              </div>
            ))
          ) : (
            <p className="text-slate-500 italic text-center py-4">
              No comments yet. Be the first to share your thoughts!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
