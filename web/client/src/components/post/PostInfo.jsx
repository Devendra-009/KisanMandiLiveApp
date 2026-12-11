import {
    Wheat,
    IndianRupee,
    Package,
} from "lucide-react";

export default function PostInfo({ post }) {
    return (
        <div className={`grid ${post.quantity == null ? "grid-cols-2" : "grid-cols-3"} gap-4 mt-5`}>

            <div className="rounded-xl bg-green-50 p-3">

                <Wheat className="text-green-600" />

                <p className="mt-2 text-sm">
                    {post.crop?.name}
                </p>

            </div>

            <div className="rounded-xl bg-blue-50 p-3">

                <IndianRupee className="text-blue-600" />

                <p className="mt-2 text-sm">
                    ₹{post.price}
                </p>

            </div>

            {post.quantity != null && <div className="rounded-xl bg-orange-50 p-3">

                <Package className="text-orange-600" />

                <p className="mt-2 text-sm">
                    {post.quantity} Qt.
                </p>

            </div>}

        </div>
    );
}