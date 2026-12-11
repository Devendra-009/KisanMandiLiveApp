import express from "express";

import {
    getNotifications,
    markNotificationAsRead,
    getUnreadCount,
    markAllNotificationsAsRead,
} from "./notification.controller.js";

import protect from "../../middleware/auth.middleware.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Get all notifications
|--------------------------------------------------------------------------
| GET /api/notifications
*/
router.get(
    "/",
    protect,
    getNotifications
);

/*
|--------------------------------------------------------------------------
| Get unread notification count
|--------------------------------------------------------------------------
| GET /api/notifications/unread-count
*/
router.get(
    "/unread-count",
    protect,
    getUnreadCount
);

/*
|--------------------------------------------------------------------------
| Mark single notification as read
|--------------------------------------------------------------------------
| PATCH /api/notifications/:id/read
*/
router.patch(
    "/:id/read",
    protect,
    markNotificationAsRead
);

/*
|--------------------------------------------------------------------------
| Mark all notifications as read
|--------------------------------------------------------------------------
| PATCH /api/notifications/read-all
*/
router.patch(
    "/read-all",
    protect,
    markAllNotificationsAsRead
);

export default router;