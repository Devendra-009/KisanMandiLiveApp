export default function NotificationSkeleton() {

    return (

        <div className="space-y-3">

            {[1, 2, 3, 4, 5].map(
                (item) => (

                    <div
                        key={item}
                        className="flex animate-pulse items-center gap-4 rounded-xl bg-white p-4 shadow-sm"
                    >

                        <div className="h-12 w-12 rounded-full bg-gray-200" />

                        <div className="flex-1 space-y-2">

                            <div className="h-4 w-1/3 rounded bg-gray-200" />

                            <div className="h-3 w-2/3 rounded bg-gray-200" />

                        </div>

                    </div>

                )
            )}

        </div>
    );
}