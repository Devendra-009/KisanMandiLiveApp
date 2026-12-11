import { useEffect } from "react";
import { X, UserPlus } from "lucide-react";

import {
    useFollowers,
    useFollowing,
} from "@/hooks/useFollow";

export default function FollowersModal({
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

    const isLoading = isFollowers
        ? followersLoading
        : followingLoading;


    // Close with ESC
    useEffect(() => {

        const handleKeyDown = (event) => {

            if (event.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            document.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };

    }, [onClose]);


    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onClick={onClose}
        >

            <div
                className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
                onClick={(event) =>
                    event.stopPropagation()
                }
            >

                {/* HEADER */}

                <div className="flex items-center justify-between border-b px-5 py-4">

                    <h2 className="text-xl font-semibold">

                        {isFollowers
                            ? "Followers"
                            : "Following"}

                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-2 transition hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>

                </div>


                {/* CONTENT */}

                <div className="max-h-[500px] overflow-y-auto">

                    {isLoading && (

                        <div className="space-y-4 p-5">

                            {[1, 2, 3, 4].map(
                                (item) => (

                                    <div
                                        key={item}
                                        className="flex items-center gap-3 animate-pulse"
                                    >

                                        <div className="h-12 w-12 rounded-full bg-gray-200" />

                                        <div className="space-y-2">

                                            <div className="h-4 w-32 rounded bg-gray-200" />

                                            <div className="h-3 w-20 rounded bg-gray-200" />

                                        </div>

                                    </div>
                                )
                            )}

                        </div>
                    )}


                    {!isLoading &&
                        users.length === 0 && (

                            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">

                                <UserPlus
                                    size={42}
                                    className="mb-3 text-gray-300"
                                />

                                <p className="font-medium text-gray-700">
                                    {isFollowers
                                        ? "No followers yet"
                                        : "Not following anyone yet"}
                                </p>

                            </div>
                        )}


                    {!isLoading &&
                        users.length > 0 && (

                            <div className="divide-y">

                                {users.map((item) => {

                                    const person =
                                        isFollowers
                                            ? item.follower
                                            : item.following;

                                    if (!person) {
                                        return null;
                                    }

                                    return (

                                        <div
                                            key={item._id}
                                            className="flex items-center gap-3 px-5 py-4 transition hover:bg-gray-50"
                                        >

                                            {/* PROFILE IMAGE */}

                                            <img
                                                src={
                                                    person.profileImage ||
                                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                        person.fullName ||
                                                        "User"
                                                    )}`
                                                }
                                                alt={
                                                    person.fullName ||
                                                    "User"
                                                }
                                                className="h-12 w-12 rounded-full object-cover"
                                            />


                                            {/* USER INFO */}

                                            <div className="min-w-0 flex-1">

                                                <p className="truncate font-semibold text-gray-900">

                                                    {person.fullName ||
                                                        "Unknown User"}

                                                </p>

                                                <p className="truncate text-sm text-gray-500">

                                                    {person.role ||
                                                        "User"}

                                                </p>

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