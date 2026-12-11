import { X } from "lucide-react";

import FollowButton from "@/components/follow/FollowButton";


export default function FollowListModal({
    title,
    users = [],
    loading = false,
    type,
    onClose,
}) {

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onClick={onClose}
        >

            <div
                className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >

                {/* ==================================================
                    HEADER
                ================================================== */}

                <div className="flex items-center justify-between border-b px-5 py-4">

                    <h2 className="text-xl font-bold">
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-2 transition hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>

                </div>


                {/* ==================================================
                    CONTENT
                ================================================== */}

                <div className="max-h-[500px] overflow-y-auto p-4">

                    {loading && (

                        <div className="py-10 text-center text-gray-500">
                            Loading...
                        </div>

                    )}


                    {!loading && users.length === 0 && (

                        <div className="py-10 text-center text-gray-500">

                            {type === "followers"
                                ? "No followers yet."
                                : "Not following anyone yet."}

                        </div>

                    )}


                    {!loading && users.length > 0 && (

                        <div className="space-y-3">

                            {users.map((item) => {

                                const person =
                                    type === "followers"
                                        ? item?.follower
                                        : item?.following;

                                if (!person?._id) {
                                    return null;
                                }

                                return (

                                    <div
                                        key={person._id}
                                        className="flex items-center justify-between rounded-xl p-2 transition hover:bg-gray-50"
                                    >

                                        {/* USER */}

                                        <div className="flex min-w-0 items-center gap-3">

                                            <img
                                                src={
                                                    person.profileImage ||
                                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                        person.fullName || "User"
                                                    )}`
                                                }
                                                alt={
                                                    person.fullName ||
                                                    "User"
                                                }
                                                className="h-11 w-11 shrink-0 rounded-full object-cover"
                                            />

                                            <div className="min-w-0">

                                                <p className="truncate font-semibold">
                                                    {person.fullName}
                                                </p>

                                                {person.email && (
                                                    <p className="truncate text-xs text-gray-500">
                                                        {person.email}
                                                    </p>
                                                )}

                                            </div>

                                        </div>


                                        {/* FOLLOW BUTTON */}

                                        <FollowButton
                                            userId={person._id}
                                            className="shrink-0 px-4 py-2"
                                        />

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