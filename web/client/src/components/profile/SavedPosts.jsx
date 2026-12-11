export default function SavedPosts({
    posts = [],
}) {
    if (!posts.length) {
        return (
            <p className="py-10 text-center text-gray-500">
                No Saved Posts
            </p>
        );
    }

    return (
        <div className="grid gap-5">

            {posts.map((post) => (
                <div
                    key={post._id}
                    className="rounded-xl border bg-white p-5 shadow-sm"
                >

                    <h3 className="font-semibold">
                        {post.crop?.name}
                    </h3>

                    <p className="mt-2 text-gray-600">
                        {post.description}
                    </p>

                    <div className="mt-4 flex justify-between text-sm text-gray-500">

                        <span>
                            ₹ {post.price}
                        </span>

                        {post.quantity != null && <span>{post.quantity} Qt.</span>}

                    </div>

                </div>
            ))}

        </div>
    );
}