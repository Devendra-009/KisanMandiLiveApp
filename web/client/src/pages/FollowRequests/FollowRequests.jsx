import {
    Check,
    X,
    UserPlus,
} from "lucide-react";

import {
    useFollowRequests,
    useAcceptFollowRequest,
    useRejectFollowRequest,
} from "@/hooks/useFollow";


export default function FollowRequests() {

    const {
        data,
        isLoading,
    } = useFollowRequests();

    const requests =
        data?.data || [];

    const acceptMutation =
        useAcceptFollowRequest();

    const rejectMutation =
        useRejectFollowRequest();


    const handleAccept = (requestId) => {

        acceptMutation.mutate(
            requestId
        );
    };


    const handleReject = (requestId) => {

        rejectMutation.mutate(
            requestId
        );
    };


    if (isLoading) {

        return (
            <div className="rounded-2xl bg-white p-8 shadow">

                <div className="animate-pulse space-y-5">

                    {[1, 2, 3].map(
                        (item) => (
                            <div
                                key={item}
                                className="h-20 rounded-xl bg-gray-100"
                            />
                        )
                    )}

                </div>

            </div>
        );
    }


    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="rounded-2xl bg-white p-6 shadow">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-green-100 p-3">

                        <UserPlus
                            size={24}
                            className="text-green-600"
                        />

                    </div>

                    <div>

                        <h1 className="text-2xl font-bold">
                            Follow Requests
                        </h1>

                        <p className="text-sm text-gray-500">
                            People who want to follow you
                        </p>

                    </div>

                </div>

            </div>


            {/* Requests */}

            <div className="rounded-2xl bg-white shadow">

                {requests.length === 0 ? (

                    <div className="px-6 py-16 text-center">

                        <UserPlus
                            size={42}
                            className="mx-auto mb-4 text-gray-300"
                        />

                        <h2 className="text-lg font-semibold">
                            No follow requests
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            You don't have any pending requests.
                        </p>

                    </div>

                ) : (

                    <div className="divide-y">

                        {requests.map(
                            (request) => {

                                const follower =
                                    request.follower;

                                const requestId =
                                    request._id;


                                return (
                                    <div
                                        key={requestId}
                                        className="flex items-center justify-between gap-4 p-5"
                                    >

                                        {/* User */}

                                        <div className="flex min-w-0 items-center gap-4">

                                            <img
                                                src={
                                                    follower?.profileImage ||
                                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                        follower?.fullName ||
                                                        "User"
                                                    )}`
                                                }
                                                alt={
                                                    follower?.fullName ||
                                                    "User"
                                                }
                                                className="h-14 w-14 rounded-full object-cover"
                                            />

                                            <div className="min-w-0">

                                                <h3 className="truncate font-semibold">

                                                    {follower?.fullName ||
                                                        "User"}

                                                </h3>

                                                <p className="text-sm capitalize text-gray-500">

                                                    {follower?.role ||
                                                        "Farmer"}

                                                </p>

                                                <p className="truncate text-xs text-gray-400">

                                                    {[
                                                        follower?.village,
                                                        follower?.district,
                                                        follower?.state,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(", ")}

                                                </p>

                                            </div>

                                        </div>


                                        {/* Actions */}

                                        <div className="flex shrink-0 gap-2">

                                            <button
                                                onClick={() =>
                                                    handleAccept(
                                                        requestId
                                                    )
                                                }
                                                disabled={
                                                    acceptMutation.isPending
                                                }
                                                className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
                                            >

                                                <Check
                                                    size={17}
                                                />

                                                Accept

                                            </button>


                                            <button
                                                onClick={() =>
                                                    handleReject(
                                                        requestId
                                                    )
                                                }
                                                disabled={
                                                    rejectMutation.isPending
                                                }
                                                className="flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                                            >

                                                <X
                                                    size={17}
                                                />

                                                Reject

                                            </button>

                                        </div>

                                    </div>
                                );
                            }
                        )}

                    </div>

                )}

            </div>

        </div>
    );
}