export default function SkeletonPost() {
    return (
        <div className="rounded-2xl bg-white p-5 shadow animate-pulse">

            <div className="flex gap-3">

                <div className="h-12 w-12 rounded-full bg-gray-300" />

                <div className="space-y-2 flex-1">

                    <div className="h-4 w-40 rounded bg-gray-300" />

                    <div className="h-3 w-24 rounded bg-gray-200" />

                </div>

            </div>

            <div className="mt-5 h-80 rounded-xl bg-gray-300" />

            <div className="mt-5 flex justify-between">

                <div className="h-8 w-16 rounded bg-gray-300" />

                <div className="h-8 w-16 rounded bg-gray-300" />

                <div className="h-8 w-16 rounded bg-gray-300" />

                <div className="h-8 w-16 rounded bg-gray-300" />

            </div>

        </div>
    );
}