import { useQuery } from "@tanstack/react-query";

import {
    getUnreadNotificationCount,
} from "@/services/notification/notification.service";

export default function useUnreadNotifications() {

    const query = useQuery({
        queryKey: [
            "notifications",
            "unread-count",
        ],

        queryFn: getUnreadNotificationCount,

        refetchInterval: 10000,

        refetchOnWindowFocus: true,
    });

    return {
        count: query.data?.data?.count || 0,

        isLoading: query.isLoading,

        refetch: query.refetch,
    };
}