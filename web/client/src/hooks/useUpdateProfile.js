import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { updateProfile } from "@/services/user/user.service";

export default function useUpdateProfile() {

    const queryClient = useQueryClient();

    return useMutation({

        mutationFn: updateProfile,

        onSuccess: () => {

            toast.success("Profile updated successfully");

            queryClient.invalidateQueries({
                queryKey: ["profile"],
            });

        },

        onError: (error) => {

            toast.error(
                error.response?.data?.message ||
                "Unable to update profile"
            );

        },

    });

}