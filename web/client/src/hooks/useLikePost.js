import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import {
    likePost,
    unlikePost,
} from "@/services/post/post.service";

export default function useLikePost() {
    const queryClient = useQueryClient();

    const likeMutation = useMutation({
        mutationFn: likePost,

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["posts"],
            });
        },

        onError: (error) => {
            toast.error(
                error.response?.data?.message ||
                "Unable to like post"
            );
        },
    });

    const unlikeMutation = useMutation({
        mutationFn: unlikePost,

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["posts"],
            });
        },

        onError: (error) => {
            toast.error(
                error.response?.data?.message ||
                "Unable to unlike post"
            );
        },
    });

    return {
        likeMutation,
        unlikeMutation,
    };
}