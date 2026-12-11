import { Sprout } from "lucide-react";

export default function EmptyFeed() {
    return (
        <div className="rounded-2xl bg-white p-12 text-center shadow">

            <Sprout
                size={60}
                className="mx-auto text-green-600"
            />

            <h2 className="mt-5 text-2xl font-bold">

                No Posts Yet

            </h2>

            <p className="mt-3 text-gray-500">

                Farmers haven't posted anything yet.

            </p>

        </div>
    );
}