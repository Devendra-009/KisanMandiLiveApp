import Loader from "@/components/common/Loader/Loader";
import PostCard from "./PostCard";

import usePosts from "@/hooks/usePosts";

export default function Feed() {

    const { data, isLoading } = usePosts();

    if (isLoading) {
        return <Loader />;
    }

    const posts = data?.data?.posts ?? [];

    if (!posts.length) {
        return (
            <div className="rounded-2xl bg-white p-10 text-center shadow">
                <h2 className="text-2xl font-bold">
                    No Posts Yet
                </h2>

                <p className="mt-3 text-gray-500">
                    Be the first one to post.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-5">

            {posts.map((post) => (
                <PostCard
                    key={post._id}
                    post={post}
                />
            ))}

        </div>
    );
}