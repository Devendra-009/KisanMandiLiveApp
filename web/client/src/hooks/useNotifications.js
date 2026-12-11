import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from "@/services/notification/notification.service";

export default function useNotifications() {

    const queryClient = useQueryClient();

    /*
    |--------------------------------------------------------------------------
    | Get Notifications
    |--------------------------------------------------------------------------
    */

    const notificationsQuery = useQuery({
        queryKey: ["notifications"],
        queryFn: getNotifications,
    });

    /*
    |--------------------------------------------------------------------------
    | Mark Single Notification As Read
    |--------------------------------------------------------------------------
    */

    const markReadMutation = useMutation({

        mutationFn: markNotificationAsRead,

        onSuccess: () => {

            queryClient.invalidateQueries({
                queryKey: ["notifications"],
            });

            queryClient.invalidateQueries({
                queryKey: [
                    "notifications",
                    "unread-count",
                ],
            });

        },

        onError: (error) => {

            toast.error(
                error.response?.data?.message ||
                "Unable to update notification."
            );

        },
    });

    /*
    |--------------------------------------------------------------------------
    | Mark All Notifications As Read
    |--------------------------------------------------------------------------
    */

    const markAllReadMutation = useMutation({

        mutationFn: markAllNotificationsAsRead,

        onSuccess: () => {

            queryClient.invalidateQueries({
                queryKey: ["notifications"],
            });

            queryClient.invalidateQueries({
                queryKey: [
                    "notifications",
                    "unread-count",
                ],
            });

            toast.success(
                "All notifications marked as read"
            );
        },

        onError: (error) => {

            toast.error(
                error.response?.data?.message ||
                "Unable to update notifications."
            );

        },
    });

    return {

        notifications:
            notificationsQuery.data?.data || [],

        isLoading:
            notificationsQuery.isLoading,

        isFetching:
            notificationsQuery.isFetching,

        error:
            notificationsQuery.error,

        markAsRead:
            markReadMutation.mutate,

        markAllAsRead:
            markAllReadMutation.mutate,

        isMarkingRead:
            markReadMutation.isPending,

        isMarkingAllRead:
            markAllReadMutation.isPending,

        refetch:
            notificationsQuery.refetch,
    };
}