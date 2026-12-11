import Notification from "./notification.model.js";

export const createNotificationService = async ({
  sender,
  recipient,
  type,
  title,
  message,
  post = null,
  comment = null,
}) => {
  if (!sender || !recipient) return null;

  if (sender.toString() === recipient.toString()) return null;

  if (type === "like") {
    const existing = await Notification.findOne({
      sender,
      recipient,
      type: "like",
      post,
    });
    if (existing) return existing;
  }

  return Notification.create({
    sender,
    recipient,
    type,
    title,
    message,
    post,
    comment,
    isRead: false,
  });
};

const visibleTypes = ["like", "comment", "post"];

export const getNotificationsService = async (userId) =>
  Notification.find({
    recipient: userId,
    type: { $in: visibleTypes },
  })
    .populate("sender", "fullName profileImage")
    .populate("post", "description price quantity images")
    .populate("comment")
    .sort({ createdAt: -1 });

export const markAsReadService = async (notificationId, userId) =>
  Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { $set: { isRead: true } },
    { new: true }
  );

export const getUnreadCountService = async (userId) =>
  Notification.countDocuments({
    recipient: userId,
    isRead: false,
    type: { $in: visibleTypes },
  });

export const markAllAsReadService = async (userId) => {
  await Notification.updateMany(
    {
      recipient: userId,
      isRead: false,
      type: { $in: visibleTypes },
    },
    { $set: { isRead: true } }
  );
  return true;
};
