import toast from "react-hot-toast";

export default async function sharePost(post) {
    const shareData = {
        title: "Kisan Mandi Live",
        text: post.description || "Check this crop post",
        url: `${window.location.origin}/posts/${post._id}`,
    };

    try {
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            await navigator.clipboard.writeText(
                shareData.url
            );

            toast.success(
                "Post link copied successfully."
            );
        }
    } catch (err) {
        console.log(err);
    }
}