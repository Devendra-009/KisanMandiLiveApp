import { useMutation, useQueryClient } from "@tanstack/react-query";

import toast from "react-hot-toast";

import { createPost } from "@/services/post/post.service";

export default function useCreatePost() {

    const queryClient = useQueryClient();

    return useMutation({

        mutationFn:createPost,

        onSuccess:()=>{

            toast.success("Post Created Successfully");

            queryClient.invalidateQueries({
                queryKey:["posts"],
            });

        },

        onError:(error)=>{

            toast.error(
                error.response?.data?.message ||
                "Unable to create post."
            );

        },

    });

}