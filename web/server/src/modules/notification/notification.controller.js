import {
    getNotificationsService,
    markAsReadService,
    getUnreadCountService,
    markAllAsReadService,
} from "./notification.service.js";

/*
|--------------------------------------------------------------------------
| GET ALL NOTIFICATIONS
|--------------------------------------------------------------------------
*/

export const getNotifications = async (
    req,
    res,
    next
) => {
    try {

        const notifications =
            await getNotificationsService(
                req.user._id
            );

        return res.status(200).json({

            success: true,

            statusCode: 200,

            message:
                "Notifications fetched successfully",

            data: notifications,

        });

    } catch (error) {

        next(error);

    }
};


/*
|--------------------------------------------------------------------------
| MARK ONE NOTIFICATION AS READ
|--------------------------------------------------------------------------
*/

export const markNotificationAsRead =
    async (req, res, next) => {

        try {

            const notification =
                await markAsReadService(
                    req.params.id,
                    req.user._id
                );

            if (!notification) {

                return res.status(404).json({

                    success: false,

                    statusCode: 404,

                    message:
                        "Notification not found",

                });

            }

            return res.status(200).json({

                success: true,

                statusCode: 200,

                message:
                    "Notification marked as read",

                data: notification,

            });

        } catch (error) {

            next(error);

        }
    };


/*
|--------------------------------------------------------------------------
| GET UNREAD COUNT
|--------------------------------------------------------------------------
*/

export const getUnreadCount =
    async (req, res, next) => {

        try {

            const count =
                await getUnreadCountService(
                    req.user._id
                );

            return res.status(200).json({

                success: true,

                statusCode: 200,

                message:
                    "Unread count fetched successfully",

                data: {
                    count,
                },

            });

        } catch (error) {

            next(error);

        }
    };


/*
|--------------------------------------------------------------------------
| MARK ALL NOTIFICATIONS AS READ
|--------------------------------------------------------------------------
*/

export const markAllNotificationsAsRead =
    async (req, res, next) => {

        try {

            await markAllAsReadService(
                req.user._id
            );

            return res.status(200).json({

                success: true,

                statusCode: 200,

                message:
                    "All notifications marked as read",

            });

        } catch (error) {

            next(error);

        }
    };