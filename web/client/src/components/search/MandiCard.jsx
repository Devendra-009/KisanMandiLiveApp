import { Store } from "lucide-react";

export default function MandiCard({ mandi }) {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition">

            <div className="flex items-center gap-4">

                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">

                    <Store
                        size={28}
                        className="text-orange-600"
                    />

                </div>

                <div>

                    <h2 className="text-lg font-semibold">
                        {mandi.name}
                    </h2>

                    <p className="text-gray-500">
                        {mandi.district},{" "}
                        {mandi.state}
                    </p>

                </div>

            </div>

        </div>
    );
}