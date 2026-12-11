export default function SearchSkeleton() {
    return (
        <div className="space-y-4">

            {[1, 2, 3, 4, 5].map((item) => (
                <div
                    key={item}
                    className="h-20 animate-pulse rounded-xl bg-gray-200"
                />
            ))}

        </div>
    );
}