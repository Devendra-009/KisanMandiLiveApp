import PostCard from "@/components/post/PostCard";

export default function MyPosts({ posts = [] }) {
  if (!posts.length) return <div className="card p-12 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-2xl">🌱</div><h3 className="mt-4 text-lg font-extrabold text-slate-800">No posts yet</h3><p className="mt-1 text-sm text-slate-500">Share your harvest with the Kisan Mandi community.</p></div>;
  return <div className="space-y-5">{posts.map(post => <PostCard key={post._id} post={post} />)}</div>;
}
