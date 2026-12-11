import {
    Heart,
    MessageCircle,
    UserPlus,
    Bookmark,
    FileText,
    Bell,
} from "lucide-react";

const notificationIcons = {
    like: Heart,
    comment: MessageCircle,
    follow: UserPlus,
    save: Bookmark,
    post: FileText,
    message: MessageCircle,
    system: Bell,
};

const notificationColors = {
    like: "bg-red-100 text-red-600",
    comment: "bg-blue-100 text-blue-600",
    follow: "bg-green-100 text-green-600",
    save: "bg-yellow-100 text-yellow-600",
    post: "bg-purple-100 text-purple-600",
    message: "bg-indigo-100 text-indigo-600",
    system: "bg-gray-100 text-gray-600",
};

export default function NotificationItem({
    notification,
    onRead,
}) {

    const Icon =
        notificationIcons[
            notification.type
        ] || Bell;

    const color =
        notificationColors[
            notification.type
        ] ||
        "bg-gray-100 text-gray-600";

    const sender =
        notification.sender;

    const handleClick = () => {

        if (!notification.isRead) {

            onRead(notification._id);

        }
    };

    return (

        <button
            type="button"
            onClick={handleClick}
            className={`
                flex w-full items-start gap-4
                rounded-xl border p-4 text-left
                transition hover:shadow-md
                ${
                    notification.isRead
                        ? "bg-white"
                        : "border-green-100 bg-green-50"
                }
            `}
        >

            {/* Sender */}

            <div className="relative shrink-0">

                <img
                    src={
                        sender?.profileImage ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            sender?.fullName ||
                            "User"
                        )}`
                    }
                    alt=""
                    className="h-12 w-12 rounded-full object-cover"
                />

                <div
                    className={`
                        absolute -bottom-1 -right-1
                        flex h-6 w-6
                        items-center justify-center
                        rounded-full
                        ${color}
                    `}
                >

                    <Icon size={14} />

                </div>

            </div>

            {/* Content */}

            <div className="min-w-0 flex-1">

                <div className="flex items-start justify-between gap-3">

                    <p className="text-sm text-gray-800">

                        {sender?.fullName && (

                            <span className="font-semibold">
                                {sender.fullName}
                            </span>

                        )}

                        {" "}

                        {getNotificationMessage(
                            notification
                        )}

                    </p>

                    {!notification.isRead && (

                        <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-green-600" />

                    )}

                </div>

                <p className="mt-1 text-xs text-gray-500">

                    {formatNotificationDate(
                        notification.createdAt
                    )}

                </p>

            </div>

        </button>
    );
}

function formatNotificationDate(date) {

    if (!date) {
        return "";
    }

    const notificationDate =
        new Date(date);

    const now = new Date();

    const diff =
        now.getTime() -
        notificationDate.getTime();

    const minutes =
        Math.floor(diff / 60000);

    if (minutes < 1) {
        return "Just now";
    }

    if (minutes < 60) {
        return `${minutes} min ago`;
    }

    const hours =
        Math.floor(minutes / 60);

    if (hours < 24) {
        return `${hours} hr ago`;
    }

    const days =
        Math.floor(hours / 24);

    if (days < 7) {

        return `${days} day${
            days > 1 ? "s" : ""
        } ago`;
    }

    return notificationDate.toLocaleDateString();
}

function getNotificationMessage(notification) {

    switch (notification.type) {

        case "like":
            return "liked your post";

        case "comment":
            return "commented on your post";

        case "follow":
            return "started following you";

        case "save":
            return "saved your post";

        case "post":
            return "created a new post";

        case "message":
            return "sent you a message";

        case "system":
            return "sent you a notification";

        default:
            return "interacted with your account";
    }
}