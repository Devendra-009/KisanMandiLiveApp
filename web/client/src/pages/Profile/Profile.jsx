import { useState } from "react";
import { useParams } from "react-router-dom";

import MainLayout from "@/layouts/MainLayout";

import useProfile from "@/hooks/useProfile";
import useAuth from "@/hooks/useAuth";

import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileStats from "@/components/profile/ProfileStats";
import ProfileAbout from "@/components/profile/ProfileAbout";
import FarmDetails from "@/components/profile/FarmDetails";
import SocialLinks from "@/components/profile/SocialLinks";
import EditProfileModal from "@/components/profile/EditProfileModal";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";
import ProfileTabs from "@/components/profile/ProfileTabs";
import MyPosts from "@/components/profile/MyPosts";
import SavedPosts from "@/components/profile/SavedPosts";


export default function Profile() {

    const [openEdit, setOpenEdit] =
        useState(false);

    const { user: currentUser } =
        useAuth();

    const { userId } = useParams();


    // ======================================================
    // PROFILE ID
    // ======================================================

    const profileId =
        userId || currentUser?._id;


    const {
        data,
        isLoading,
        isError,
    } = useProfile(profileId);


    const user =
        data?.data;


    // ======================================================
    // LOADING
    // ======================================================

    if (isLoading) {

        return (
            <MainLayout>
                <ProfileSkeleton />
            </MainLayout>
        );
    }


    // ======================================================
    // USER NOT FOUND
    // ======================================================

    if (isError || !user) {

        return (
            <MainLayout>

                <div className="flex min-h-[400px] items-center justify-center">

                    <div className="text-center">

                        <h2 className="text-2xl font-bold text-gray-800">
                            User not found
                        </h2>

                        <p className="mt-2 text-gray-500">
                            This profile may no longer exist.
                        </p>

                    </div>

                </div>

            </MainLayout>
        );
    }


    // ======================================================
    // OWN PROFILE
    // ======================================================

    const isOwnProfile =
        currentUser?._id?.toString() ===
        user?._id?.toString();


    return (
        <MainLayout>

            <div className="space-y-8">

                {/* ==================================================
                    PROFILE HEADER
                ================================================== */}

                <ProfileHeader
                    user={user}
                    onEdit={() =>
                        setOpenEdit(true)
                    }
                />


                {/* ==================================================
                    PROFILE STATS
                ================================================== */}

                <ProfileStats
                    user={user}
                />


                {/* ==================================================
                    PROFILE TABS
                ================================================== */}

                <ProfileTabs

                    about={
                        <div className="space-y-6">

                            <ProfileAbout
                                user={user}
                            />

                            <FarmDetails
                                user={user}
                            />

                            <SocialLinks
                                user={user}
                            />

                        </div>
                    }


                    posts={
                        <MyPosts
                            posts={
                                user?.posts || []
                            }
                        />
                    }


                    savedPosts={
                        isOwnProfile ? (
                            <SavedPosts
                                posts={
                                    user?.savedPosts || []
                                }
                            />
                        ) : null
                    }

                />

            </div>


            {/* ==================================================
                EDIT PROFILE
            ================================================== */}

            {isOwnProfile && openEdit && (

                <EditProfileModal
                    user={user}
                    onClose={() =>
                        setOpenEdit(false)
                    }
                />

            )}

        </MainLayout>
    );
}