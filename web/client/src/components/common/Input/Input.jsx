import clsx from "clsx";

export default function Input({
    label,
    error,
    className = "",
    ...props
}) {
    return (
        <div className="space-y-2">
            {label && (
                <label className="text-sm font-semibold text-gray-700">
                    {label}
                </label>
            )}

            <input
                {...props}
                className={clsx(
                    "w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition-all focus:border-green-600",
                    error &&
                        "border-red-500 focus:border-red-500",
                    className
                )}
            />

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}