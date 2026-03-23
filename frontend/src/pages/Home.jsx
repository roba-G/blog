import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState(""); // New State

  useEffect(() => {
    const fetchPosts = async () => {
      try {
          const res = await api.get("/posts");
          console.log("Post Data received:", res.data);
        setPosts(res.data);
      } catch (err) {
        console.error("Failed to fetch posts", err);
      }
    };
    fetchPosts();
  }, []);

  // Filter logic: Checks if title or author name matches search query
  const filteredPosts = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author_name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold">Latest Articles</h1>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Search posts or authors..."
            className="w-full p-2 pl-10 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <svg
            className="w-5 h-5 text-slate-500 absolute left-3 top-2.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {filteredPosts.length > 0 ? (
        filteredPosts.map((post) => (
          <article
            key={post.id}
            className="bg-slate-800 p-6 rounded-xl shadow-lg hover:ring-1 hover:ring-indigo-500 transition"
          >
            <Link to={`/post/${post.id}`}>
              <h2 className="text-2xl font-semibold text-indigo-300 hover:text-indigo-400 mb-2">
                {post.title}
              </h2>
            </Link>

            <div className="flex items-center gap-4 text-slate-400 text-sm mb-4">
              <span>By {post.author_name}</span>
              <span>•</span>
              <span>{new Date(post.created_at).toLocaleDateString()}</span>
            </div>

            <p className="text-slate-300 leading-relaxed line-clamp-2 mb-6">
              {post.content}
            </p>

            {/* In your Home.jsx mapping function */}
            <div className="flex items-center gap-2 pt-4 border-t border-slate-700/50">
              <svg
                className="w-4 h-4 text-indigo-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>

              {+(post.comment_count) > 0 ? (
                <span className="text-indigo-400 font-medium text-sm">
                  {post.comment_count}{" "}
                  {+(post.comment_count) === 1 ? "reply" : "replies"} given
                </span>
              ) : (
                <span className="text-slate-500 italic text-sm">
                  No replies have been given yet
                </span>
              )}
            </div>

            {/* Comment Count Logic */}
            {/* <div className="flex items-center gap-2 pt-4 border-t border-slate-700/50">
              <svg
                className="w-4 h-4 text-indigo-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>

              {post.comment_count > 0 ? (
                <span className="text-indigo-400 font-medium text-sm">
                  {post.comment_count}{" "}
                  {post.comment_count === 1 ? "reply" : "replies"} given
                </span>
              ) : (
                <span className="text-slate-500 italic text-sm">
                  No replies have been given yet
                </span>
              )}
            </div> */}
          </article>
        ))
      ) : (
        <div className="text-center py-10 text-slate-500">
          <p>No posts found matching "{searchQuery}"</p>
        </div>
      )}
    </div>
  );
};

export default Home;
