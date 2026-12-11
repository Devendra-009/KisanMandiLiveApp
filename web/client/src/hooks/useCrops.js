import { useQuery } from "@tanstack/react-query";

import { getAllCrops } from "@/services/crop/crop.service";

export default function useCrops() {

    return useQuery({

        queryKey:["crops"],

        queryFn:getAllCrops,

    });

}