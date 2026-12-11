import { useState } from "react";
import Button from "@/components/common/Button/Button";
import {
    useComments,
    useCreateComment,
    useDeleteComment,
} from "@/hooks/useComments";

export default function CommentModal({
    open,
    onClose,
    postId,
    currentUser,
}) {

    const [text, setText] = useState("");

    const { data, isLoading } =
        useComments(postId);

    const { mutate: addComment } =
        useCreateComment();

    const { mutate: removeComment } =
        useDeleteComment();

    if (!open) return null;

    const comments =
        data?.data || [];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">

            <div className="w-full max-w-xl rounded-2xl bg-white shadow-xl">

                <div className="flex items-center justify-between border-b p-5">

                    <h2 className="text-xl font-bold">
                        Comments
                    </h2>

                    <button
                        onClick={onClose}
                        className="text-xl"
                    >
                        ✕
                    </button>

                </div>

                <div className="h-96 overflow-y-auto p-5">

                    {isLoading && (
                        <p>Loading...</p>
                    )}

                    {!comments.length && !isLoading && (
                        <p className="text-gray-500">
                            No comments yet.
                        </p>
                    )}

                    {comments.map((comment) => (

                        <div
                            key={comment._id}
                            className="mb-5 rounded-xl bg-gray-50 p-4"
                        >

                            <div className="flex justify-between">

                                <div>

                                    <h3 className="font-semibold">
                                        {comment.user.fullName}
                                    </h3>

                                    <p className="mt-2">
                                        {comment.text}
                                    </p>

                                </div>

                                {comment.user._id ===
                                    currentUser?._id && (

                                    <button
                                        className="text-red-600"
                                        onClick={() =>
                                            removeComment(comment._id)
                                        }
                                    >
                                        Delete
                                    </button>

                                )}

                            </div>

                        </div>

                    ))}

                </div>

                <form
                    onSubmit={(e) => {

                        e.preventDefault();

                        if (!text.trim())
                            return;

                        addComment({
                            postId,
                            text,
                        });

                        setText("");

                    }}
                    className="border-t p-5"
                >

                    <div className="flex gap-3">

                        <input
                            value={text}
                            onChange={(e) =>
                                setText(
                                    e.target.value
                                )
                            }
                            placeholder="Write a comment..."
                            className="flex-1 rounded-xl border p-3"
                        />

                        <Button>
                            Send
                        </Button>

                    </div>

                </form>

            </div>

        </div>
    );
}