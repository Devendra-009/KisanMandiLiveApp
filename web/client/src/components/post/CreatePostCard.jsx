import { ImagePlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import useAuth from "@/hooks/useAuth";

export default function CreatePostCard() {

    const { user } = useAuth();

    const navigate = useNavigate();

    return (

        <div className="rounded-2xl bg-white p-6 shadow">

            <div className="flex items-center gap-4">

                <img
                    src={
                        user?.profileImage ||
                        `https://ui-avatars.com/api/?name=${user?.fullName}`
                    }
                    alt=""
                    className="h-12 w-12 rounded-full object-cover"
                />

                <button
                    onClick={() =>
                        navigate("/upload-post")
                    }
                    className="flex-1 rounded-full border px-6 py-3 text-left text-gray-500 transition hover:bg-gray-50"
                >
                    What's happening today?
                </button>

            </div>

            <button
                onClick={() =>
                    navigate("/upload-post")
                }
                className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl border py-3 font-medium transition hover:bg-green-50"
            >
                <ImagePlus size={20} />

                Upload Crop
            </button>

        </div>

    );

}