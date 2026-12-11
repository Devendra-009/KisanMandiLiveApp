import { Heart, MessageCircle, Bookmark, Share2 } from "lucide-react";

export default function PostCard({ post }) {
    return (
        <div className="rounded-2xl bg-white shadow p-5">

            <div className="flex items-center gap-3">

                <img
                    src={
                        post.farmer?.profileImage ||
                        "https://ui-avatars.com/api/?name=" +
                            encodeURIComponent(post.farmer?.fullName || "User")
                    }
                    alt=""
                    className="w-12 h-12 rounded-full object-cover"
                />

                <div>
                    <h2 className="font-semibold">
                        {post.farmer?.fullName}
                    </h2>

                    <p className="text-sm text-gray-500">
                        {post.crop?.name}
                    </p>
                </div>

            </div>

            <div className="mt-4">

                <img
                    src={
                        post.images?.length
                            ? post.images[0].url
                            : "https://placehold.co/800x500?text=No+Image"
                    }
                    alt=""
                    className="rounded-xl w-full h-80 object-cover"
                />

            </div>

            <div className="mt-4">

                <p>{post.description}</p>

            </div>

            <div className="grid grid-cols-4 mt-5 border-t pt-4">

                <button className="flex justify-center">
                    <Heart />
                </button>

                <button className="flex justify-center">
                    <MessageCircle />
                </button>

                <button className="flex justify-center">
                    <Bookmark />
                </button>

                <button className="flex justify-center">
                    <Share2 />
                </button>

            </div>

        </div>
    );
}