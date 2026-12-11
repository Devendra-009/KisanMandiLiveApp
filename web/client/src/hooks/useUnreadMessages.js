import { useQuery } from "@tanstack/react-query";

import {
    getUnreadMessageCount,
} from "@/services/chat/chat.service";


export default function useUnreadMessages() {

    const query = useQuery({

        queryKey: [
            "chat",
            "unread-count",
        ],

        queryFn:
            getUnreadMessageCount,

        refetchInterval: 10000,

        refetchOnWindowFocus: true,
    });

    return {

        count:
            query.data?.data?.count || 0,

        isLoading:
            query.isLoading,

        refetch:
            query.refetch,
    };
}