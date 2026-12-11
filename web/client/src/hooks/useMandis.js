import { useQuery } from "@tanstack/react-query";

import { getAllMandis } from "@/services/mandi/mandi.service";

export default function useMandis() {

    return useQuery({

        queryKey:["mandis"],

        queryFn:getAllMandis,

    });

}