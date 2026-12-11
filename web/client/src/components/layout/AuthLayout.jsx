export default function AuthLayout({
    title,
    subtitle,
    children,
}) {
    return (
        <div className="flex min-h-screen bg-gray-100">
            <div className="hidden w-1/2 items-center justify-center bg-green-700 lg:flex">
                <div className="max-w-md text-center text-white">
                    <h1 className="mb-5 text-5xl font-bold">
                        🌾 Kisan Mandi Live
                    </h1>

                    <p className="text-lg">
                        India's Smart Agriculture Platform
                    </p>
                </div>
            </div>

            <div className="flex flex-1 items-center justify-center p-8">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
                    <h2 className="mb-2 text-3xl font-bold">
                        {title}
                    </h2>

                    <p className="mb-8 text-gray-500">
                        {subtitle}
                    </p>

                    {children}
                </div>
            </div>
        </div>
    );
}