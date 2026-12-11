export default function ProfileAbout({ user }) {
    return (
        <div className="rounded-xl bg-white p-6 shadow">

            <h2 className="mb-4 text-xl font-semibold">
                About
            </h2>

            <p className="leading-7 text-gray-600">
                {user?.bio || "No bio available."}
            </p>

        </div>
    );
}