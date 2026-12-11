import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import {
    getComments,
    createComment,
    deleteComment,
} from "@/services/comment/comment.service";

export const useComments = (postId) => {

    return useQuery({

        queryKey: [
            "comments",
            postId,
        ],

        queryFn: () =>
            getComments(postId),

    });

};

export const useCreateComment = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn:
            createComment,

        onSuccess: (_, variables) => {

            queryClient.invalidateQueries({

                queryKey: [
                    "comments",
                    variables.postId,
                ],

            });

            queryClient.invalidateQueries({

                queryKey: [
                    "posts",
                ],

            });

            toast.success(
                "Comment Added"
            );

        },

    });

};

export const useDeleteComment = () => {

    const queryClient =
        useQueryClient();

    return useMutation({

        mutationFn:
            deleteComment,

        onSuccess: (_, commentId) => {
            queryClient.invalidateQueries({
                queryKey: ["posts"],
            });
            queryClient.invalidateQueries({
                queryKey: ["comments"],
            });
            toast.success("Comment Deleted");
        },
    });

};