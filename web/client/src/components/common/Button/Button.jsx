import clsx from "clsx";

export default function Button({
    children,
    type = "button",
    variant = "primary",
    loading = false,
    disabled = false,
    className = "",
    ...props
}) {
    const styles = {
        primary:
            "bg-green-600 hover:bg-green-700 text-white",

        secondary:
            "bg-gray-200 hover:bg-gray-300 text-gray-900",

        danger:
            "bg-red-600 hover:bg-red-700 text-white",

        outline:
            "border border-green-600 text-green-600 hover:bg-green-50",
    };

    return (
        <button
            type={type}
            disabled={loading || disabled}
            className={clsx(
                "w-full rounded-xl px-4 py-3 font-semibold transition-all duration-300 disabled:opacity-60",
                styles[variant],
                className
            )}
            {...props}
        >
            {loading ? "Please wait..." : children}
        </button>
    );
}