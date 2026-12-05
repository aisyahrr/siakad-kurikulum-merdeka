import { Form, Head, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';
import SettingsLayout from '@/layouts/settings/layout';
import { useState } from 'react';
import { Camera } from 'lucide-react';

type PageProps = {
    auth: Auth;
    roleProfile?: {
        roleLabel: string;
        fields: Array<{ label: string; value: string }>;
    } | null;
};

export default function Profile() {
    const { auth, roleProfile } = usePage<PageProps>().props;
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setAvatarPreview(event.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <SettingsLayout>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <div className="space-y-8 max-w-4xl mx-auto pb-12">
                <div className="rounded-3xl bg-[#e8ecf2] p-8 shadow-[10px_10px_20px_#c8cfd8,-10px_-10px_20px_#ffffff]">
                    <Heading
                        variant="small"
                        title="Profile"
                        description="Update your avatar, name and email address"
                    />

                    <Form
                        {...ProfileController.update.form()}
                        options={{
                            preserveScroll: true,
                        }}
                        encType="multipart/form-data"
                        className="space-y-6 mt-6"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                                        Avatar
                                    </Label>
                                    <div className="flex items-end gap-4">
                                        <div className="relative h-20 w-20 rounded-2xl overflow-hidden bg-[#e8ecf2] shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]">
                                            {avatarPreview || auth.user?.avatar_url ? (
                                                <img
                                                    src={avatarPreview || auth.user?.avatar_url || ''}
                                                    alt="Avatar preview"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center text-[#0f172a]">
                                                    <Camera size={32} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <Input
                                                type="file"
                                                name="avatar"
                                                accept="image/*"
                                                onChange={handleAvatarChange}
                                                className="block w-full text-sm text-[#475569] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#2563eb] file:text-white hover:file:bg-[#1d4ed8]"
                                            />
                                            <p className="mt-1 text-xs text-[#64748b]">PNG, JPG up to 2MB</p>
                                        </div>
                                    </div>
                                    <InputError
                                        className="mt-2 text-xs text-red-600 font-medium"
                                        message={errors.avatar}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                                        Name
                                    </Label>

                                    <Input
                                        id="name"
                                        className="mt-1 block w-full rounded-2xl bg-[#e8ecf2] border-0 px-4 py-3 text-[#0f172a] shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff] focus-visible:ring-1 focus-visible:ring-[#2563eb]"
                                        defaultValue={auth.user?.name}
                                        name="name"
                                        required
                                        autoComplete="name"
                                        placeholder="Full name"
                                    />

                                    <InputError
                                        className="mt-2 text-xs text-red-600 font-medium"
                                        message={errors.name}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                                        Email address
                                    </Label>

                                    <Input
                                        id="email"
                                        type="email"
                                        className="mt-1 block w-full rounded-2xl bg-[#e8ecf2] border-0 px-4 py-3 text-[#0f172a] shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff] focus-visible:ring-1 focus-visible:ring-[#2563eb]"
                                        defaultValue={auth.user?.email}
                                        name="email"
                                        required
                                        autoComplete="username"
                                        placeholder="Email address"
                                    />

                                    <InputError
                                        className="mt-2 text-xs text-red-600 font-medium"
                                        message={errors.email}
                                    />
                                </div>

                                <div className="flex items-center gap-4 pt-2">
                                    <Button
                                        disabled={processing}
                                        data-test="update-profile-button"
                                        className="rounded-full bg-[#2563eb] px-8 py-3 text-xs font-bold text-white shadow-[6px_6px_14px_#c8cfd8,-6px_-6px_14px_#ffffff] transition-all hover:bg-[#1d4ed8] hover:shadow-[inset_3px_3px_6px_#0f172a]"
                                    >
                                        Save Changes
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </div>

                {roleProfile && (
                    <div className="rounded-3xl bg-[#e8ecf2] p-8 shadow-[10px_10px_20px_#c8cfd8,-10px_-10px_20px_#ffffff]">
                        <Heading
                            variant="small"
                            title={`Profil ${roleProfile.roleLabel}`}
                            description="Informasi data diri terkait peran Anda"
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            {roleProfile.fields.map((field) => (
                                <div key={field.label} className="bg-[#e8ecf2] p-4 rounded-2xl shadow-[inset_2px_2px_4px_#c8cfd8,inset_-2px_-2px_4px_#ffffff]">
                                    <span className="text-[10px] font-bold text-[#64748b] uppercase">{field.label}</span>
                                    <p className="text-sm font-bold text-[#0f172a] mt-1">{field.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="rounded-3xl bg-[#e8ecf2] p-8 shadow-[10px_10px_20px_#c8cfd8,-10px_-10px_20px_#ffffff]">
                    <DeleteUser />
                </div>
            </div>
        </SettingsLayout>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};