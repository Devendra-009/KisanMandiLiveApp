import { useNavigate } from "react-router-dom";

import MainLayout from "@/layouts/MainLayout";
import CreatePostForm from "@/components/post/CreatePost/CreatePostForm";

export default function UploadPost() {
    const navigate = useNavigate();

    return (
        <MainLayout>
            <div className="mx-auto max-w-4xl">

                <div className="mb-8">

                    <h1 className="text-3xl font-bold">
                        Create New Post
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Share your crop with farmers across India.
                    </p>

                </div>

                <div className="rounded-2xl bg-white p-6 shadow">

                    <CreatePostForm
                        onSuccess={() =>
                            navigate("/")
                        }
                    />

                </div>

            </div>
        </MainLayout>
    );
}