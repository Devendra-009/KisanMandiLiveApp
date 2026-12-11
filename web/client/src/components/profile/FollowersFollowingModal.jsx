import { X, UserPlus, Users } from "lucide-react";

import {
    useFollowers,
    useFollowing,
} from "@/hooks/useFollow";


export default function FollowersFollowingModal({
    userId,
    type,
    onClose,
}) {

    const isFollowers =
        type === "followers";

    const {
        data: followersData,
        isLoading: followersLoading,
    } = useFollowers(
        isFollowers ? userId : null
    );

    const {
        data: followingData,
        isLoading: followingLoading,
    } = useFollowing(
        !isFollowers ? userId : null
    );


    const users = isFollowers
        ? followersData?.data || []
        : followingData?.data || [];


    const isLoading =
        isFollowers
            ? followersLoading
            : followingLoading;


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

            <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

                {/* ==================================================
                    HEADER
                ================================================== */}

                <div className="flex items-center justify-between border-b px-5 py-4">

                    <div className="flex items-center gap-2">

                        {isFollowers ? (
                            <Users
                                size={20}
                                className="text-green-600"
                            />
                        ) : (
                            <UserPlus
                                size={20}
                                className="text-green-600"
                            />
                        )}

                        <h2 className="text-lg font-semibold">
                            {isFollowers
                                ? "Followers"
                                : "Following"}
                        </h2>

                    </div>


                    <button
                        onClick={onClose}
                        className="rounded-full p-2 hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>

                </div>


                {/* ==================================================
                    CONTENT
                ================================================== */}

                <div className="max-h-[500px] overflow-y-auto">

                    {isLoading ? (

                        <div className="space-y-4 p-5">

                            {[1, 2, 3, 4].map(
                                (item) => (
                                    <div
                                        key={item}
                                        className="flex items-center gap-3"
                                    >

                                        <div className="h-12 w-12 animate-pulse rounded-full bg-gray-200" />

                                        <div className="flex-1 space-y-2">

                                            <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />

                                            <div className="h-3 w-20 animate-pulse rounded bg-gray-200" />

                                        </div>

                                    </div>
                                )
                            )}

                        </div>

                    ) : users.length === 0 ? (

                        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">

                            {isFollowers ? (
                                <Users
                                    size={40}
                                    className="mb-3 text-gray-300"
                                />
                            ) : (
                                <UserPlus
                                    size={40}
                                    className="mb-3 text-gray-300"
                                />
                            )}

                            <p className="font-medium text-gray-600">
                                {isFollowers
                                    ? "No followers yet"
                                    : "Not following anyone yet"}
                            </p>

                        </div>

                    ) : (

                        <div className="divide-y">

                            {users.map((user) => {

                                if (!user?._id) {
                                    return null;
                                }

                                return (
                                    <div
                                        key={user._id}
                                        className="flex items-center gap-3 px-5 py-4 transition hover:bg-gray-50"
                                    >

                                        {/* PROFILE IMAGE */}

                                        <img
                                            src={
                                                user.profileImage ||
                                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                    user.fullName || "User"
                                                )}`
                                            }
                                            alt={
                                                user.fullName ||
                                                "User"
                                            }
                                            className="h-12 w-12 rounded-full object-cover"
                                        />


                                        {/* USER INFO */}

                                        <div className="min-w-0 flex-1">

                                            <h3 className="truncate font-semibold text-gray-800">
                                                {user.fullName}
                                            </h3>

                                            <p className="truncate text-sm capitalize text-gray-500">
                                                {user.role || "User"}
                                            </p>

                                            {(user.village ||
                                                user.district) && (
                                                <p className="truncate text-xs text-gray-400">
                                                    {[
                                                        user.village,
                                                        user.district,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(", ")}
                                                </p>
                                            )}

                                        </div>

                                    </div>
                                );
                            })}

                        </div>
                    )}

                </div>

            </div>

        </div>
    );
}