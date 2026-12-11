import {
    UserPlus,
    UserCheck,
    Clock,
    UserMinus,
} from "lucide-react";

import {
    useFollowStatus,
    useFollowUser,
    useUnfollowUser,
    useCancelFollowRequest,
} from "@/hooks/useFollow";


export default function FollowButton({
    userId,
    className = "",
}) {

    const {
        data,
        isLoading,
    } = useFollowStatus(userId);


    const followMutation =
        useFollowUser();

    const unfollowMutation =
        useUnfollowUser();

    const cancelMutation =
        useCancelFollowRequest();


    const status =
        data?.data?.status ||
        data?.status ||
        "none";


    const handleClick = () => {

        if (!userId) return;


        if (status === "following") {

            unfollowMutation.mutate(userId);

            return;
        }


        if (status === "requested") {

            cancelMutation.mutate(userId);

            return;
        }


        followMutation.mutate(userId);
    };


    const isPending =
        followMutation.isPending ||
        unfollowMutation.isPending ||
        cancelMutation.isPending;


    if (isLoading) {

        return (
            <button
                disabled
                className={`rounded-xl bg-gray-200 px-5 py-2 text-sm font-medium text-gray-500 ${className}`}
            >
                Loading...
            </button>
        );
    }


    if (status === "following") {

        return (
            <button
                onClick={handleClick}
                disabled={isPending}
                className={`flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 ${className}`}
            >
                <UserCheck size={17} />

                {isPending
                    ? "Updating..."
                    : "Following"}
            </button>
        );
    }


    if (status === "requested") {

        return (
            <button
                onClick={handleClick}
                disabled={isPending}
                className={`flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 ${className}`}
            >
                <Clock size={17} />

                {isPending
                    ? "Cancelling..."
                    : "Requested"}
            </button>
        );
    }


    return (
        <button
            onClick={handleClick}
            disabled={isPending}
            className={`flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-60 ${className}`}
        >
            <UserPlus size={17} />

            {isPending
                ? "Following..."
                : "Follow"}
        </button>
    );
}