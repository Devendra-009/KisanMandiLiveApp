import {
    MapPin,
    BadgeCheck,
    Pencil,
    UserPlus,
    UserCheck,
    Clock,
    Check,
} from "lucide-react";

import {
    useFollowStatus,
    useFollowUser,
    useUnfollowUser,
    useCancelFollowRequest,
    useAcceptFollowRequest,
} from "@/hooks/useFollow";


export default function ProfileHeader({
    user,
    onEdit,
}) {

    const currentUserId = user?._id;

    const {
        data: statusResponse,
        isLoading: statusLoading,
    } = useFollowStatus(
        currentUserId
    );


    const followStatus =
        statusResponse?.data?.status ||
        "none";


    const followMutation =
        useFollowUser();

    const unfollowMutation =
        useUnfollowUser();

    const cancelMutation =
        useCancelFollowRequest();

    const acceptMutation =
        useAcceptFollowRequest();


    // ==================================================
    // FOLLOW
    // ==================================================

    const handleFollow = () => {

        if (!currentUserId) {
            return;
        }

        followMutation.mutate(
            currentUserId
        );
    };


    // ==================================================
    // UNFOLLOW
    // ==================================================

    const handleUnfollow = () => {

        if (!currentUserId) {
            return;
        }

        const confirmed =
            window.confirm(
                `Unfollow ${user?.fullName || "this user"}?`
            );

        if (!confirmed) {
            return;
        }

        unfollowMutation.mutate(
            currentUserId
        );
    };


    // ==================================================
    // CANCEL REQUEST
    // ==================================================

    const handleCancelRequest = () => {

        if (!currentUserId) {
            return;
        }

        cancelMutation.mutate(
            currentUserId
        );
    };


    // ==================================================
    // ACCEPT REQUEST
    // ==================================================

    const handleAcceptRequest = () => {

        const requestId =
            statusResponse?.data?.requestId;

        if (!requestId) {
            return;
        }

        acceptMutation.mutate(
            requestId
        );
    };


    // ==================================================
    // FOLLOW BUTTON
    // ==================================================

    const renderFollowButton = () => {

        // Own profile
        if (
            followStatus === "self"
        ) {
            return (
                <button
                    onClick={onEdit}
                    className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-700"
                >
                    <Pencil size={18} />

                    Edit Profile
                </button>
            );
        }


        // Loading
        if (statusLoading) {

            return (
                <button
                    disabled
                    className="rounded-xl bg-gray-200 px-6 py-3 font-medium text-gray-500"
                >
                    Loading...
                </button>
            );
        }


        // Incoming request
        if (
            followStatus === "incoming"
        ) {

            return (
                <div className="flex gap-2">

                    <button
                        onClick={
                            handleAcceptRequest
                        }
                        disabled={
                            acceptMutation.isPending
                        }
                        className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
                    >
                        <Check size={18} />

                        {acceptMutation.isPending
                            ? "Accepting..."
                            : "Accept"}
                    </button>

                    <button
                        onClick={() => {
                            // Request rejection is handled
                            // from Follow Requests page.
                            window.location.href =
                                "/follow-requests";
                        }}
                        className="rounded-xl border border-gray-300 px-5 py-3 font-medium text-gray-700 transition hover:bg-gray-100"
                    >
                        View Request
                    </button>

                </div>
            );
        }


        // Following
        if (
            followStatus === "following"
        ) {

            return (
                <button
                    onClick={
                        handleUnfollow
                    }
                    disabled={
                        unfollowMutation.isPending
                    }
                    className="flex items-center gap-2 rounded-xl border border-green-600 px-6 py-3 font-medium text-green-700 transition hover:bg-green-50 disabled:opacity-50"
                >
                    <UserCheck size={18} />

                    {unfollowMutation.isPending
                        ? "Unfollowing..."
                        : "Following"}
                </button>
            );
        }


        // Requested
        if (
            followStatus === "requested"
        ) {

            return (
                <button
                    onClick={
                        handleCancelRequest
                    }
                    disabled={
                        cancelMutation.isPending
                    }
                    className="flex items-center gap-2 rounded-xl border border-gray-300 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                >
                    <Clock size={18} />

                    {cancelMutation.isPending
                        ? "Cancelling..."
                        : "Requested"}
                </button>
            );
        }


        // Follower
        if (
            followStatus === "follower"
        ) {

            return (
                <button
                    onClick={
                        handleFollow
                    }
                    disabled={
                        followMutation.isPending
                    }
                    className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
                >
                    <UserPlus size={18} />

                    {followMutation.isPending
                        ? "Sending..."
                        : "Follow Back"}
                </button>
            );
        }


        // None
        return (
            <button
                onClick={
                    handleFollow
                }
                disabled={
                    followMutation.isPending
                }
                className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
            >
                <UserPlus size={18} />

                {followMutation.isPending
                    ? "Sending..."
                    : "Follow"}
            </button>
        );
    };


    return (

        <div className="overflow-hidden rounded-3xl bg-white shadow">

            {/* ==================================================
                COVER
            ================================================== */}

            <div
                className="h-64 bg-cover bg-center"
                style={{
                    backgroundImage: `url(${
                        user?.coverImage ||
                        "https://images.unsplash.com/photo-1500937386664-56d1dfef3854"
                    })`,
                }}
            />


            {/* ==================================================
                CONTENT
            ================================================== */}

            <div className="relative px-8 pb-8">

                {/* ==================================================
                    AVATAR
                ================================================== */}

                <img
                    src={
                        user?.profileImage ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            user?.fullName || "User"
                        )}`
                    }
                    alt={
                        user?.fullName ||
                        "Profile"
                    }
                    className="absolute -top-16 h-32 w-32 rounded-full border-4 border-white bg-white object-cover shadow-lg"
                />


                <div className="ml-40 flex flex-col justify-between gap-6 pt-6 md:flex-row">

                    {/* ==================================================
                        USER INFORMATION
                    ================================================== */}

                    <div>

                        <div className="flex items-center gap-2">

                            <h2 className="text-4xl font-bold">

                                {user?.fullName ||
                                    "User"}

                            </h2>


                            {user?.isVerifiedFarmer && (
                                <BadgeCheck
                                    className="text-blue-500"
                                    size={24}
                                />
                            )}

                        </div>


                        <p className="mt-1 capitalize text-lg text-gray-500">

                            {user?.role ||
                                "Farmer"}

                        </p>


                        <div className="mt-3 flex items-center gap-2 text-gray-500">

                            <MapPin size={18} />

                            <span>

                                {[
                                    user?.village,
                                    user?.district,
                                    user?.state,
                                ]
                                    .filter(Boolean)
                                    .join(", ") ||
                                    "Location not added"}

                            </span>

                        </div>

                    </div>


                    {/* ==================================================
                        FOLLOW / EDIT
                    ================================================== */}

                    <div className="flex items-start">

                        {renderFollowButton()}

                    </div>

                </div>

            </div>

        </div>
    );
}