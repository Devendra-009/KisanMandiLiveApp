import PostHeader from "./PostHeader";
import PostInfo from "./PostInfo";
import PostActions from "./PostActions";
import ImageCarousel from "./ImageCarousel";
import ReportPostButton from "./ReportPostButton";

export default function PostCard({ post }) {
    return (
        <div className="post-card">

            <div className="p-5">

                <PostHeader post={post} />

                {post.description && (
                    <p className="mt-4 text-gray-700 leading-7">
                        {post.description}
                    </p>
                )}

                <ImageCarousel
                    images={post.images}
                />

                <PostInfo
                    post={post}
                />

            </div>

            <PostActions
                post={post}
            />
            <div className="border-t border-slate-100 px-4 py-2">
                <ReportPostButton postId={post._id} />
            </div>

        </div>
    );
}