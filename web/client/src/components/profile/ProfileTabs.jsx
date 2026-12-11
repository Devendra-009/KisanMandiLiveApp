import { useState } from "react";

export default function ProfileTabs({
    about,
    posts,
    savedPosts,
}) {
    const [tab, setTab] = useState("about");

    return (
        <div className="rounded-2xl bg-white shadow">

            <div className="flex border-b">

                {[
                    {
                        id: "about",
                        label: "About",
                    },
                    {
                        id: "posts",
                        label: "My Posts",
                    },
                    {
                        id: "saved",
                        label: "Saved Posts",
                    },
                ].map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setTab(item.id)}
                        className={`flex-1 border-b-2 px-6 py-4 font-semibold transition ${
                            tab === item.id
                                ? "border-green-600 text-green-600"
                                : "border-transparent hover:bg-gray-50"
                        }`}
                    >
                        {item.label}
                    </button>
                ))}

            </div>

            <div className="p-6 space-y-6">

                {tab === "about" && about}

                {tab === "posts" && posts}

                {tab === "saved" && savedPosts}

            </div>

        </div>
    );
}