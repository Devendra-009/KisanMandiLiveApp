import NotificationItem from "./NotificationItem";
import NotificationSkeleton from "./NotificationSkeleton";

export default function NotificationList({
    notifications = [],
    isLoading,
    onRead,
}) {

    if (isLoading) {
        return <NotificationSkeleton />;
    }

    if (!notifications.length) {

        return (
            <div className="rounded-2xl bg-white p-12 text-center shadow-sm">

                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">
                    🔔
                </div>

                <h3 className="text-lg font-semibold">
                    No notifications
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                    You're all caught up!
                </p>

            </div>
        );
    }

    return (
        <div className="space-y-3">

            {notifications.map(
                (notification) => (

                    <NotificationItem
                        key={notification._id}
                        notification={notification}
                        onRead={onRead}
                    />

                )
            )}

        </div>
    );
}