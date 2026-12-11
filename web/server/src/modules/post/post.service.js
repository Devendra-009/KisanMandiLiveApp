import Post from "./post.model.js";
import ApiError from "../../utils/ApiError.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";
import User from "../user/user.model.js";

import {
    createNotificationService,
} from "../notification/notification.service.js";

import Notification from "../notification/notification.model.js";

/*
|--------------------------------------------------------------------------
| CREATE POST
|--------------------------------------------------------------------------
*/

export const createPostService = async (data) => {

    const uploadedImages = [];

    if (data.images?.length) {

        for (const file of data.images) {

            const result =
                await uploadOnCloudinary(file.path);

            if (!result?.secure_url) {
                throw new ApiError(
                    500,
                    "Image upload failed"
                );
            }

            uploadedImages.push({
                url: result.secure_url,
                public_id: result.public_id,
            });
        }
    }

    const post = await Post.create({
        ...data,
        images: uploadedImages,
    });

    return await Post.findById(post._id)
        .populate(
            "farmer",
            "fullName village district state profileImage"
        )
        .populate(
            "crop",
            "name"
        )
        .populate(
            "mandi",
            "name district state"
        );
};


/*
|--------------------------------------------------------------------------
| GET ALL POSTS
|--------------------------------------------------------------------------
*/

export const getAllPostsService = async ({
    page = 1,
    limit = 10,
}) => {

    const skip =
        (page - 1) * limit;

    const posts =
        await Post.find({
            isActive: true,
        })
            .populate(
                "farmer",
                "fullName village district state profileImage"
            )
            .populate(
                "crop",
                "name"
            )
            .populate(
                "mandi",
                "name district state"
            )
            .sort({
                createdAt: -1,
            })
            .skip(skip)
            .limit(limit);

    const totalPosts =
        await Post.countDocuments({
            isActive: true,
        });

    return {
        posts,

        pagination: {
            totalPosts,
            currentPage: page,
            totalPages:
                Math.ceil(
                    totalPosts / limit
                ),
            limit,
        },
    };
};


/*
|--------------------------------------------------------------------------
| GET POST BY ID
|--------------------------------------------------------------------------
*/

export const getPostByIdService = async (
    postId
) => {

    const post =
        await Post.findById(postId)
            .populate(
                "farmer",
                "fullName village district state profileImage"
            )
            .populate(
                "crop",
                "name"
            )
            .populate(
                "mandi",
                "name district state"
            );

    if (!post) {
        throw new ApiError(
            404,
            "Post not found"
        );
    }

    return post;
};


/*
|--------------------------------------------------------------------------
| UPDATE POST
|--------------------------------------------------------------------------
*/

export const updatePostService = async (
    postId,
    userId,
    updateData
) => {

    const post =
        await Post.findById(postId);

    if (!post) {
        throw new ApiError(
            404,
            "Post not found"
        );
    }

    if (
        !post.farmer ||
        post.farmer.toString() !==
            userId.toString()
    ) {
        throw new ApiError(
            403,
            "You are not allowed to update this post"
        );
    }

    Object.assign(
        post,
        updateData
    );

    await post.save();

    return await Post.findById(post._id)
        .populate(
            "farmer",
            "fullName profileImage"
        )
        .populate(
            "crop",
            "name"
        )
        .populate(
            "mandi",
            "name district state"
        );
};


/*
|--------------------------------------------------------------------------
| DELETE POST
|--------------------------------------------------------------------------
*/

export const deletePostService = async (
    postId,
    userId
) => {

    const post =
        await Post.findById(postId);

    if (!post) {
        throw new ApiError(
            404,
            "Post not found"
        );
    }

    if (
        !post.farmer ||
        post.farmer.toString() !==
            userId.toString()
    ) {
        throw new ApiError(
            403,
            "You are not allowed to delete this post"
        );
    }

    post.isActive = false;

    await post.save();
};


/*
|--------------------------------------------------------------------------
| LIKE POST
|--------------------------------------------------------------------------
*/

export const likePostService = async (
    postId,
    userId
) => {

    console.log("=================================");
    console.log("❤️ LIKE POST");
    console.log("postId:", postId);
    console.log("userId:", userId);
    console.log("=================================");

    const post = await Post.findById(postId);

    if (!post || !post.isActive) {
        throw new ApiError(
            404,
            "Post not found"
        );
    }

    console.log("👤 POST OWNER:", post.farmer);
    console.log("👤 LIKED BY:", userId);

    /*
    |--------------------------------------------------------------------------
    | Check already liked
    |--------------------------------------------------------------------------
    */

    const alreadyLiked = post.likes.some(
        (id) =>
            id.toString() ===
            userId.toString()
    );

    if (alreadyLiked) {
        throw new ApiError(
            400,
            "Post already liked"
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Add Like
    |--------------------------------------------------------------------------
    */

    post.likes.push(userId);

    post.likesCount = post.likes.length;

    await post.save();

    console.log("✅ Like saved");

    /*
    |--------------------------------------------------------------------------
    | Create Notification
    |--------------------------------------------------------------------------
    */

    if (
        post.farmer &&
        userId &&
        post.farmer.toString() !==
            userId.toString()
    ) {

        console.log("🔔 Creating LIKE notification");

        console.log(
            "Sender:",
            userId
        );

        console.log(
            "Recipient:",
            post.farmer
        );

        await createNotificationService({

            sender: userId,

            recipient: post.farmer,

            type: "like",

            title: "New Like",

            message: "liked your post",

            post: post._id,

        });

        console.log(
            "✅ LIKE notification process completed"
        );

    } else {

        console.log(
            "⚠️ Notification skipped"
        );

        console.log(
            "post.farmer:",
            post.farmer
        );

        console.log(
            "userId:",
            userId
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Return updated post
    |--------------------------------------------------------------------------
    */

    return await Post.findById(post._id)

        .populate(
            "farmer",
            "fullName profileImage"
        )

        .populate(
            "crop",
            "name"
        )

        .populate(
            "mandi",
            "name district state"
        );
};


/*
|--------------------------------------------------------------------------
| UNLIKE POST
|--------------------------------------------------------------------------
*/

export const unlikePostService = async (
    postId,
    userId
) => {

    const post =
        await Post.findById(postId);

    if (
        !post ||
        !post.isActive
    ) {
        throw new ApiError(
            404,
            "Post not found"
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Remove User From Likes
    |--------------------------------------------------------------------------
    */

    post.likes =
        post.likes.filter(
            (id) =>
                id.toString() !==
                userId.toString()
        );

    post.likesCount =
        post.likes.length;

    await post.save();

    /*
    |--------------------------------------------------------------------------
    | Remove Previous Like Notification
    |--------------------------------------------------------------------------
    |
    | This allows:
    |
    | Like
    | ↓
    | Unlike
    | ↓
    | Like again
    | ↓
    | New notification
    |
    */

    if (post.farmer) {

        await Notification.deleteOne({
            sender: userId,
            recipient: post.farmer,
            post: post._id,
            type: "like",
        });

    }

    return post;
};


/*
|--------------------------------------------------------------------------
| GET POST LIKES
|--------------------------------------------------------------------------
*/

export const getPostLikesService = async (
    postId
) => {

    const post =
        await Post.findById(postId)
            .populate(
                "likes",
                "fullName profileImage"
            );

    if (
        !post ||
        !post.isActive
    ) {
        throw new ApiError(
            404,
            "Post not found"
        );
    }

    return post.likes;
};


/*
|--------------------------------------------------------------------------
| SAVE POST
|--------------------------------------------------------------------------
*/

export const savePostService = async (
    postId,
    userId
) => {

    const post =
        await Post.findById(postId);

    if (
        !post ||
        !post.isActive
    ) {
        throw new ApiError(
            404,
            "Post not found"
        );
    }

    const user =
        await User.findById(userId);

    if (!user) {
        throw new ApiError(
            404,
            "User not found"
        );
    }

    const alreadySaved =
        user.savedPosts.some(
            (id) =>
                id.toString() ===
                postId.toString()
        );

    if (alreadySaved) {
        throw new ApiError(
            400,
            "Post already saved"
        );
    }

    user.savedPosts.push(
        postId
    );

    await user.save();

    /*
    |--------------------------------------------------------------------------
    | SAVE Notification
    |--------------------------------------------------------------------------
    */

    if (
        post.farmer &&
        post.farmer.toString() !==
            userId.toString()
    ) {

        try {

            await createNotificationService({

                sender: userId,

                recipient: post.farmer,

                type: "save",

                title: "Post Saved",

                message:
                    "saved your post",

                post: post._id,

            });

        } catch (error) {

            console.error(
                "Save notification failed:",
                error.message
            );

        }
    }

    return user.savedPosts;
};


/*
|--------------------------------------------------------------------------
| UNSAVE POST
|--------------------------------------------------------------------------
*/

export const unsavePostService = async (
    postId,
    userId
) => {

    const user =
        await User.findById(userId);

    if (!user) {
        throw new ApiError(
            404,
            "User not found"
        );
    }

    user.savedPosts =
        user.savedPosts.filter(
            (id) =>
                id.toString() !==
                postId.toString()
        );

    await user.save();

    /*
    |--------------------------------------------------------------------------
    | Remove Save Notification
    |--------------------------------------------------------------------------
    */

    const post =
        await Post.findById(postId);

    if (post?.farmer) {

        await Notification.deleteOne({
            sender: userId,
            recipient: post.farmer,
            post: post._id,
            type: "save",
        });

    }

    return user.savedPosts;
};


/*
|--------------------------------------------------------------------------
| GET SAVED POSTS
|--------------------------------------------------------------------------
*/

export const getSavedPostsService = async (
    userId
) => {

    const user =
        await User.findById(userId)
            .populate({
                path: "savedPosts",

                populate: [
                    {
                        path: "farmer",
                        select:
                            "fullName profileImage",
                    },

                    {
                        path: "crop",
                        select: "name image",
                    },

                    {
                        path: "mandi",
                        select:
                            "name district state",
                    },
                ],
            });

    if (!user) {
        throw new ApiError(
            404,
            "User not found"
        );
    }

    return user.savedPosts;
};