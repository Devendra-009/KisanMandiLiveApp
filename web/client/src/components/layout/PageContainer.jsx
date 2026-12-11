export default function PageContainer({
    children,
}) {
    return (
        <div className="mx-auto w-full max-w-7xl">
            {children}
        </div>
    );
}