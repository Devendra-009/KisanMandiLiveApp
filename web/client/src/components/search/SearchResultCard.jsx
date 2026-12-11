export default function SearchResultCard({
    title,
    subtitle,
    image,
}) {
    return (
        <div className="flex items-center gap-4 rounded-xl border bg-white p-4">

            <img
                src={
                    image ||
                    "https://ui-avatars.com/api/?name=User"
                }
                alt=""
                className="h-14 w-14 rounded-full object-cover"
            />

            <div>

                <h2 className="font-semibold">
                    {title}
                </h2>

                <p className="text-sm text-gray-500">
                    {subtitle}
                </p>

            </div>

        </div>
    );
}