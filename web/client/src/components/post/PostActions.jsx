import { useState } from "react";
import { Heart, Bookmark, MessageCircle, Share2 } from "lucide-react";

import useAuth from "@/hooks/useAuth";
import useLikePost from "@/hooks/useLikePost";
import useSavePost from "@/hooks/useSavePost";

import CommentModal from "./CommentModal";
import sharePost from "@/utils/sharePost";

export default function PostActions({ post }) {
  const { user } = useAuth();

  const [openComments, setOpenComments] = useState(false);

  const { likeMutation, unlikeMutation } = useLikePost();

  const { saveMutation, unsaveMutation } = useSavePost();

  // Check if current user already liked the post
  const liked = post.likes?.some(
    (id) => id === user?._id || id?._id === user?._id,
  );

  // Check if current user already saved the post
  const saved = user?.savedPosts?.some(
    (id) => id === post._id || id?._id === post._id,
  );

  const handleLike = () => {
    if (liked) {
      unlikeMutation.mutate(post._id);
    } else {
      likeMutation.mutate(post._id);
    }
  };

  const handleSave = () => {
    if (saved) {
      unsaveMutation.mutate(post._id);
    } else {
      saveMutation.mutate(post._id);
    }
  };

  return (
    <>
      <div className="grid grid-cols-4 border-t">
        {/* Like */}
        <button
          onClick={handleLike}
          className={`py-4 flex items-center justify-center gap-2 transition ${
            liked ? "text-red-600" : "hover:bg-red-50"
          }`}
        >
          <Heart size={20} fill={liked ? "currentColor" : "none"} />

          <span>{post.likesCount || 0}</span>
        </button>

        {/* Comment */}
        <button
          onClick={() => setOpenComments(true)}
          className="py-4 flex items-center justify-center gap-2 hover:bg-gray-100"
        >
          <MessageCircle size={20} />

          <span>{post.commentsCount || 0}</span>
        </button>

        {/* Save */}
        <button
          onClick={handleSave}
          className={`py-4 flex items-center justify-center transition ${
            saved ? "text-green-600" : "hover:bg-gray-100"
          }`}
        >
          <Bookmark size={20} fill={saved ? "currentColor" : "none"} />
        </button>

        {/* Share */}
        <button
          onClick={() => sharePost(post)}
          className="py-4 flex justify-center hover:bg-gray-100"
        >
          <Share2 size={20} />
        </button>
      </div>

      <CommentModal
        open={openComments}
        onClose={() => setOpenComments(false)}
        postId={post._id}
        currentUser={user}
      />
    </>
  );
}
