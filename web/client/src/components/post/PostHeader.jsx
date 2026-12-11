import { MapPin, UserPlus, UserCheck, Clock3 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import TimeAgo from "./TimeAgo";

import useAuth from "@/hooks/useAuth";

import {
    useFollowStatus,
    useFollowUser,
    useUnfollowUser,
    useCancelFollowRequest,
} from "@/hooks/useFollow";

export default function PostHeader({ post }) {

    const navigate = useNavigate();

    const { user: currentUser } = useAuth();


    // ======================================================
    // FARMER
    // ======================================================

    const farmer = post?.farmer;

    const farmerId =
        farmer?._id ||
        farmer?.id;


    // ======================================================
    // CHECK OWN POST
    // ======================================================

    const isOwnPost =
        currentUser?._id &&
        farmerId &&
        String(currentUser._id) === String(farmerId);


    // ======================================================
    // FOLLOW STATUS
    // ======================================================

    const {
        data: followStatusData,
        isLoading: statusLoading,
    } = useFollowStatus(
        isOwnPost ? null : farmerId
    );


    // ======================================================
    // FOLLOW MUTATIONS
    // ======================================================

    const followMutation =
        useFollowUser();

    const unfollowMutation =
        useUnfollowUser();

    const cancelMutation =
        useCancelFollowRequest();


    // ======================================================
    // NORMALIZE STATUS
    // ======================================================

    const followStatus =
        followStatusData?.data?.status ||
        followStatusData?.status ||
        "none";


    // ======================================================
    // FOLLOW STATUS HELPERS
    // ======================================================

    const isPending =
        followStatus === "pending" ||
        followStatus === "requested";

    const isFollowing =
        followStatus === "accepted" ||
        followStatus === "following";


    // ======================================================
    // LOADING MUTATION
    // ======================================================

    const isMutating =
        followMutation.isPending ||
        unfollowMutation.isPending ||
        cancelMutation.isPending;


    // ======================================================
    // FOLLOW CLICK
    // ======================================================

    const handleFollow = (event) => {

        event.stopPropagation();

        if (!farmerId || isMutating) {
            return;
        }

        followMutation.mutate(farmerId);
    };


    // ======================================================
    // CANCEL REQUEST
    // ======================================================

    const handleCancelRequest = (event) => {

        event.stopPropagation();

        if (!farmerId || isMutating) {
            return;
        }

        cancelMutation.mutate(farmerId);
    };


    // ======================================================
    // UNFOLLOW
    // ======================================================

    const handleUnfollow = (event) => {

        event.stopPropagation();

        if (!farmerId || isMutating) {
            return;
        }

        unfollowMutation.mutate(farmerId);
    };


    // ======================================================
    // OPEN PROFILE
    // ======================================================

    const handleProfileClick = () => {

        if (!farmerId) {
            return;
        }

        navigate(
            `/profile/${farmerId}`
        );
    };


    // ======================================================
    // FOLLOW BUTTON
    // ======================================================

    const renderFollowButton = () => {

        // Own post → no follow button
        if (isOwnPost) {
            return null;
        }


        // Status loading
        if (statusLoading) {

            return (
                <div
                    className="
                        h-8
                        w-20
                        animate-pulse
                        rounded-lg
                        bg-gray-100
                    "
                />
            );

        }


        // Pending request
        if (isPending) {

            return (
                <button
                    type="button"
                    onClick={
                        handleCancelRequest
                    }
                    disabled={isMutating}
                    className="
                        flex
                        items-center
                        gap-1.5
                        rounded-lg
                        border
                        border-gray-300
                        px-3
                        py-1.5
                        text-sm
                        font-medium
                        text-gray-600
                        transition
                        hover:bg-gray-100
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                    "
                    title="Cancel follow request"
                >

                    <Clock3
                        size={15}
                    />

                    {cancelMutation.isPending
                        ? "Cancelling..."
                        : "Requested"}

                </button>
            );

        }


        // Already following
        if (isFollowing) {

            return (
                <button
                    type="button"
                    onClick={
                        handleUnfollow
                    }
                    disabled={isMutating}
                    className="
                        flex
                        items-center
                        gap-1.5
                        rounded-lg
                        border
                        border-green-600
                        px-3
                        py-1.5
                        text-sm
                        font-medium
                        text-green-700
                        transition
                        hover:bg-green-50
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                    "
                    title="Unfollow user"
                >

                    <UserCheck
                        size={15}
                    />

                    {unfollowMutation.isPending
                        ? "Unfollowing..."
                        : "Following"}

                </button>
            );

        }


        // Not following
        return (
            <button
                type="button"
                onClick={
                    handleFollow
                }
                disabled={isMutating}
                className="
                    flex
                    items-center
                    gap-1.5
                    rounded-lg
                    bg-green-600
                    px-3
                    py-1.5
                    text-sm
                    font-medium
                    text-white
                    transition
                    hover:bg-green-700
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                "
                title="Follow user"
            >

                <UserPlus
                    size={15}
                />

                {followMutation.isPending
                    ? "Following..."
                    : "Follow"}

            </button>
        );

    };


    // ======================================================
    // RENDER
    // ======================================================

    return (

        <div className="flex items-start justify-between">


            {/* ==================================================
                USER INFORMATION
            ================================================== */}

            <div className="flex min-w-0 gap-3">


                {/* ==================================================
                    PROFILE IMAGE
                ================================================== */}

                <button
                    type="button"
                    onClick={
                        handleProfileClick
                    }
                    className="shrink-0"
                >

                    <img
                        src={
                            farmer?.profileImage ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                farmer?.fullName ||
                                "User"
                            )}`
                        }
                        className="
                            h-12
                            w-12
                            rounded-full
                            object-cover
                            transition
                            hover:opacity-80
                        "
                        alt={
                            farmer?.fullName ||
                            "User"
                        }
                    />

                </button>


                {/* ==================================================
                    NAME + LOCATION
                ================================================== */}

                <div className="min-w-0">


                    <button
                        type="button"
                        onClick={
                            handleProfileClick
                        }
                        className="
                            block
                            truncate
                            text-left
                            font-semibold
                            text-gray-900
                            hover:text-green-600
                        "
                    >

                        {farmer?.fullName ||
                            "User"}

                    </button>


                    <div
                        className="
                            flex
                            items-center
                            gap-2
                            text-sm
                            text-gray-500
                        "
                    >

                        <MapPin
                            size={14}
                        />

                        <span className="truncate">
                            {post?.mandi?.name ||
                                farmer?.village ||
                                farmer?.location ||
                                "Location not available"}
                        </span>

                    </div>

                </div>

            </div>


            {/* ==================================================
                RIGHT SIDE
            ================================================== */}

            <div
                className="
                    ml-3
                    flex
                    shrink-0
                    flex-col
                    items-end
                    gap-2
                "
            >

                {/* Follow button */}

                {renderFollowButton()}


                {/* Time */}

                <TimeAgo
                    date={
                        post?.createdAt
                    }
                />

            </div>

        </div>

    );
}