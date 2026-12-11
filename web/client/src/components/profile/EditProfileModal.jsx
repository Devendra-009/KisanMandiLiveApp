import { useState } from "react";
import { X } from "lucide-react";

import useUpdateProfile from "@/hooks/useUpdateProfile";

export default function EditProfileModal({
    user,
    onClose,
}) {
    const { mutateAsync, isPending } =
        useUpdateProfile();

    const [form, setForm] = useState({
        fullName: user?.fullName || "",
        bio: user?.bio || "",
        village: user?.village || "",
        district: user?.district || "",
        state: user?.state || "",
        farmName: user?.farmName || "",
        farmSize: user?.farmSize || "",
        farmingType:
            user?.farmingType || "Traditional",
        website: user?.website || "",
        facebook: user?.facebook || "",
        instagram: user?.instagram || "",
        linkedin: user?.linkedin || "",
        youtube: user?.youtube || "",
    });

    const [profileImage, setProfileImage] =
        useState(null);

    const [coverImage, setCoverImage] =
        useState(null);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();

        Object.keys(form).forEach((key) => {
            formData.append(key, form[key]);
        });

        if (profileImage) {
            formData.append(
                "profileImage",
                profileImage
            );
        }

        if (coverImage) {
            formData.append(
                "coverImage",
                coverImage
            );
        }

        await mutateAsync(formData);

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white">

                <div className="sticky top-0 flex items-center justify-between border-b bg-white p-6">

                    <h2 className="text-2xl font-bold">
                        Edit Profile
                    </h2>

                    <button onClick={onClose}>
                        <X />
                    </button>

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 p-6"
                >

                    <div className="grid gap-6 md:grid-cols-2">

                        <div>

                            <label className="mb-2 block font-medium">
                                Profile Image
                            </label>

                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    setProfileImage(
                                        e.target.files[0]
                                    )
                                }
                            />

                        </div>

                        <div>

                            <label className="mb-2 block font-medium">
                                Cover Image
                            </label>

                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    setCoverImage(
                                        e.target.files[0]
                                    )
                                }
                            />

                        </div>

                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <input
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            placeholder="Full Name"
                            className="rounded-xl border p-3"
                        />

                        <input
                            name="farmName"
                            value={form.farmName}
                            onChange={handleChange}
                            placeholder="Farm Name"
                            className="rounded-xl border p-3"
                        />

                        <input
                            name="village"
                            value={form.village}
                            onChange={handleChange}
                            placeholder="Village"
                            className="rounded-xl border p-3"
                        />

                        <input
                            name="district"
                            value={form.district}
                            onChange={handleChange}
                            placeholder="District"
                            className="rounded-xl border p-3"
                        />

                        <input
                            name="state"
                            value={form.state}
                            onChange={handleChange}
                            placeholder="State"
                            className="rounded-xl border p-3"
                        />

                        <input
                            name="farmSize"
                            value={form.farmSize}
                            onChange={handleChange}
                            placeholder="Farm Size"
                            className="rounded-xl border p-3"
                        />

                        <select
                            name="farmingType"
                            value={form.farmingType}
                            onChange={handleChange}
                            className="rounded-xl border p-3"
                        >
                            <option>
                                Traditional
                            </option>

                            <option>
                                Organic
                            </option>

                            <option>
                                Mixed
                            </option>

                        </select>

                    </div>

                    <textarea
                        rows={5}
                        name="bio"
                        value={form.bio}
                        onChange={handleChange}
                        placeholder="About yourself..."
                        className="w-full rounded-xl border p-3"
                    />

                    <h3 className="border-t pt-6 text-xl font-semibold">
                        Social Links
                    </h3>

                    <div className="grid gap-5 md:grid-cols-2">

                        <input
                            name="website"
                            value={form.website}
                            onChange={handleChange}
                            placeholder="Website"
                            className="rounded-xl border p-3"
                        />

                        <input
                            name="facebook"
                            value={form.facebook}
                            onChange={handleChange}
                            placeholder="Facebook"
                            className="rounded-xl border p-3"
                        />

                        <input
                            name="instagram"
                            value={form.instagram}
                            onChange={handleChange}
                            placeholder="Instagram"
                            className="rounded-xl border p-3"
                        />

                        <input
                            name="linkedin"
                            value={form.linkedin}
                            onChange={handleChange}
                            placeholder="LinkedIn"
                            className="rounded-xl border p-3"
                        />

                        <input
                            name="youtube"
                            value={form.youtube}
                            onChange={handleChange}
                            placeholder="YouTube"
                            className="rounded-xl border p-3"
                        />

                    </div>

                    <div className="flex justify-end gap-4 border-t pt-6">

                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border px-6 py-3"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isPending}
                            className="rounded-xl bg-green-600 px-6 py-3 text-white hover:bg-green-700"
                        >
                            {isPending
                                ? "Saving..."
                                : "Save Changes"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}