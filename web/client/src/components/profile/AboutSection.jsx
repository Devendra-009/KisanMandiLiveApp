export default function AboutSection({ user }) {
    return (
        <div className="space-y-5">

            <div>

                <h3 className="font-semibold">
                    Bio
                </h3>

                <p className="text-gray-600">
                    {user?.bio || "Not Added"}
                </p>

            </div>

            <div className="grid grid-cols-2 gap-5">

                <div>

                    <h3 className="font-semibold">
                        Farm Name
                    </h3>

                    <p>{user?.farmName || "-"}</p>

                </div>

                <div>

                    <h3 className="font-semibold">
                        Farm Size
                    </h3>

                    <p>
                        {user?.farmSize || 0}{" "}
                        {user?.farmSizeUnit}
                    </p>

                </div>

                <div>

                    <h3 className="font-semibold">
                        Farming Type
                    </h3>

                    <p>{user?.farmingType}</p>

                </div>

                <div>

                    <h3 className="font-semibold">
                        Experience
                    </h3>

                    <p>
                        {user?.experience} Years
                    </p>

                </div>

            </div>

        </div>
    );
}