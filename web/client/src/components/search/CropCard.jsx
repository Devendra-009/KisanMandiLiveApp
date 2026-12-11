import { Wheat } from "lucide-react";

export default function CropCard({ crop }) {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition">

            <div className="flex items-center gap-4">

                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">

                    <Wheat
                        size={28}
                        className="text-green-700"
                    />

                </div>

                <div>

                    <h2 className="text-lg font-semibold">
                        {crop.name}
                    </h2>

                    <p className="text-gray-500">
                        Crop
                    </p>

                </div>

            </div>

        </div>
    );
}