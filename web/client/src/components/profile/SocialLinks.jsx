import {
    FaFacebook,
    FaInstagram,
    FaLinkedin,
    FaYoutube,
    FaGlobe,
} from "react-icons/fa";

export default function SocialLinks({ user }) {

    const links = [
        {
            name: "Website",
            url: user?.website,
            icon: FaGlobe,
            color: "text-green-600",
            bg: "bg-green-100",
        },
        {
            name: "Facebook",
            url: user?.facebook,
            icon: FaFacebook,
            color: "text-blue-600",
            bg: "bg-blue-100",
        },
        {
            name: "Instagram",
            url: user?.instagram,
            icon: FaInstagram,
            color: "text-pink-600",
            bg: "bg-pink-100",
        },
        {
            name: "LinkedIn",
            url: user?.linkedin,
            icon: FaLinkedin,
            color: "text-sky-700",
            bg: "bg-sky-100",
        },
        {
            name: "YouTube",
            url: user?.youtube,
            icon: FaYoutube,
            color: "text-red-600",
            bg: "bg-red-100",
        },
    ];

    return (
        <div className="rounded-2xl bg-white p-6 shadow">

            <h2 className="mb-6 text-2xl font-bold">
                Social Links
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {links.map((item) => {

                    const Icon = item.icon;

                    return (
                        <a
                            key={item.name}
                            href={item.url || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center gap-4 rounded-xl border p-4 transition-all duration-300 ${
                                item.url
                                    ? "hover:shadow-md hover:scale-[1.02]"
                                    : "cursor-not-allowed opacity-50"
                            }`}
                            onClick={(e) => {
                                if (!item.url) {
                                    e.preventDefault();
                                }
                            }}
                        >
                            <div
                                className={`flex h-12 w-12 items-center justify-center rounded-full ${item.bg}`}
                            >
                                <Icon
                                    className={item.color}
                                    size={24}
                                />
                            </div>

                            <div>

                                <h3 className="font-semibold">
                                    {item.name}
                                </h3>

                                <p className="max-w-[180px] truncate text-sm text-gray-500">
                                    {item.url || "Not Added"}
                                </p>

                            </div>

                        </a>
                    );

                })}

            </div>

        </div>
    );
}