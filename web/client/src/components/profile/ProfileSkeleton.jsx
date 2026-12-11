export default function ProfileSkeleton() {
    return (
        <div className="space-y-6">

            <div className="h-64 animate-pulse rounded-2xl bg-gray-200" />

            <div className="grid grid-cols-4 gap-5">

                {[1,2,3,4].map((i)=>(
                    <div
                        key={i}
                        className="h-28 animate-pulse rounded-xl bg-gray-200"
                    />
                ))}

            </div>

            <div className="h-56 animate-pulse rounded-xl bg-gray-200" />

        </div>
    );
}