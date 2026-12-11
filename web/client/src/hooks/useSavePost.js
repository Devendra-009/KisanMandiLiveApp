import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import {
    savePost,
    unsavePost,
} from "@/services/post/post.service";

export default function useSavePost() {
    const queryClient = useQueryClient();

    const saveMutation = useMutation({
        mutationFn: savePost,

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["posts"],
            });
        },

        onError: (error) => {
            toast.error(
                error.response?.data?.message ||
                    "Unable to save post"
            );
        },
    });

    const unsaveMutation = useMutation({
        mutationFn: unsavePost,

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["posts"],
            });
        },

        onError: (error) => {
            toast.error(
                error.response?.data?.message ||
                    "Unable to unsave post"
            );
        },
    });

    return {
        saveMutation,
        unsaveMutation,
    };
}