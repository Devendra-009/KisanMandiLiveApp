import { useQuery } from "@tanstack/react-query";

import {
    getProfile,
} from "@/services/user/user.service";


// ======================================================
// GET PROFILE
// ======================================================

export default function useProfile(userId) {

    return useQuery({

        queryKey: [
            "profile",
            userId,
        ],

        queryFn: () =>
            getProfile(userId),

        enabled: !!userId,

        staleTime: 30000,

    });
}