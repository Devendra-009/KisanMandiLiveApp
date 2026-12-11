import MainLayout from "@/layouts/MainLayout";

import useNotifications from "@/hooks/useNotifications";

import NotificationList from "@/components/notification/NotificationList";

export default function Notifications() {

    const {
        notifications,
        isLoading,
        markAsRead,
        markAllAsRead,
        isMarkingAllRead,
    } = useNotifications();

    const unreadCount =
        notifications.filter(
            (item) => !item.isRead
        ).length;

    return (

        <MainLayout>

            <div className="mx-auto max-w-4xl space-y-6">

                {/* Header */}

                <div className="flex items-center justify-between">

                    <div>

                        <h1 className="text-3xl font-bold">
                            Notifications
                        </h1>

                        <p className="mt-1 text-gray-500">
                            Stay updated with your activity
                        </p>

                    </div>

                    {unreadCount > 0 && (

                        <button
                            onClick={markAllAsRead}
                            disabled={isMarkingAllRead}
                            className="rounded-xl border border-green-600 px-4 py-2 text-sm font-medium text-green-600 transition hover:bg-green-50 disabled:opacity-50"
                        >

                            {isMarkingAllRead
                                ? "Marking..."
                                : "Mark all as read"}

                        </button>

                    )}

                </div>

                {/* Unread Count */}

                {!isLoading &&
                    unreadCount > 0 && (

                        <div className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">

                            You have{" "}

                            <strong>
                                {unreadCount}
                            </strong>{" "}

                            unread notification
                            {unreadCount !== 1
                                ? "s"
                                : ""}.

                        </div>

                    )}

                {/* Notification List */}

                <NotificationList
                    notifications={notifications}
                    isLoading={isLoading}
                    onRead={markAsRead}
                />

            </div>

        </MainLayout>
    );
}