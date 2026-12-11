import { MapPin, BadgeCheck } from "lucide-react";

export default function FarmerCard({ farmer }) {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition">

            <div className="flex items-center gap-4">

                <img
                    src={
                        farmer.profileImage ||
                        `https://ui-avatars.com/api/?name=${farmer.fullName}`
                    }
                    alt={farmer.fullName}
                    className="h-16 w-16 rounded-full object-cover"
                />

                <div className="flex-1">

                    <div className="flex items-center gap-2">

                        <h2 className="text-lg font-semibold">
                            {farmer.fullName}
                        </h2>

                        {farmer.isVerifiedFarmer && (
                            <BadgeCheck
                                size={18}
                                className="text-blue-500"
                            />
                        )}

                    </div>

                    <p className="text-sm text-gray-500 capitalize">
                        {farmer.role}
                    </p>

                    <div className="mt-1 flex items-center gap-1 text-sm text-gray-500">

                        <MapPin size={15} />

                        {[
                            farmer.village,
                            farmer.district,
                            farmer.state,
                        ]
                            .filter(Boolean)
                            .join(", ")}

                    </div>

                </div>

            </div>

        </div>
    );
}