"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Camera, Save, Twitter, Instagram, Youtube, MessageCircle, Send, Loader2, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useLanguage } from "@/contexts/LanguageContext";

interface SocialLink {
    platform: string;
    url: string;
    username: string;
}

export default function EditProfilePage() {
    const { t } = useLanguage();
    const [userId, setUserId] = useState<Id<"users"> | null>(null);

    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [bio, setBio] = useState("");
    const [location, setLocation] = useState("");

    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
    // null means "remove", undefined means "no change"
    const [avatarStorageId, setAvatarStorageId] = useState<string | null | undefined>(undefined);
    const [coverImageStorageId, setCoverImageStorageId] = useState<string | null | undefined>(undefined);

    const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("flodly_user");
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                setUserId(parsed.id);
                if (!name) setName(parsed.name || "");
            } catch (e) {
                console.error("Failed to parse user", e);
            }
        }
    }, []);

    const userData = useQuery(api.simpleAuth.getUserById, userId ? { userId } : "skip");
    const generateUploadUrl = useMutation(api.files.generateUploadUrl);
    const updateUser = useMutation(api.users.updateUser);

    useEffect(() => {
        if (userData) {
            setName(userData.name || "");
            // @ts-ignore
            setUsername(userData.username || "");
            // @ts-ignore
            setBio(userData.bio || "");
            // @ts-ignore
            setLocation(userData.location || "");
            // @ts-ignore
            if (userData.avatarUrl) setAvatarUrl(userData.avatarUrl);
            // @ts-ignore
            if (userData.coverImageUrl) setCoverImageUrl(userData.coverImageUrl);
            // @ts-ignore
            if (userData.socialLinks) setSocialLinks(userData.socialLinks);
        }
    }, [userData]);

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>, type: "avatar" | "cover") => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const postUrl = await generateUploadUrl();
            const result = await fetch(postUrl, {
                method: "POST",
                headers: { "Content-Type": file.type },
                body: file,
            });

            if (!result.ok) throw new Error(`Upload failed: ${result.statusText}`);

            const { storageId } = await result.json();
            const tempUrl = URL.createObjectURL(file);

            if (type === "avatar") {
                setAvatarStorageId(storageId);
                setAvatarUrl(tempUrl);
            } else {
                setCoverImageStorageId(storageId);
                setCoverImageUrl(tempUrl);
            }
        } catch (err) {
            console.error("Upload failed", err);
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemoveImage = (type: "avatar" | "cover") => {
        if (type === "avatar") {
            setAvatarUrl(null);
            setAvatarStorageId(null); // Mark for deletion
        } else {
            setCoverImageUrl(null);
            setCoverImageStorageId(null); // Mark for deletion
        }
    };

    const handleAddSocial = (platform: string) => {
        const username = window.prompt(t("settings.editProfile.enterUsername", { platform }));
        if (username) {
            const newLink: SocialLink = {
                platform,
                username,
                url: `https://${platform.toLowerCase()}.com/${username}` // Simple URL logic
            };
            setSocialLinks([...socialLinks, newLink]);
        }
    };

    const handleRemoveSocial = (index: number) => {
        const newLinks = [...socialLinks];
        newLinks.splice(index, 1);
        setSocialLinks(newLinks);
    };

    const handleSave = async () => {
        if (!userId) return;
        setIsSaving(true);
        try {
            await updateUser({
                userId,
                name,
                username,
                bio,
                location,
                avatar: avatarStorageId, // undefined = no change, null = delete, string = update
                coverImage: coverImageStorageId,
                socialLinks
            });

            const storedUser = localStorage.getItem("flodly_user");
            if (storedUser) {
                const parsed = JSON.parse(storedUser);
                localStorage.setItem("flodly_user", JSON.stringify({
                    ...parsed,
                    name,
                }));
            }
        } catch (error) {
            console.error("Failed to update profile", error);
        } finally {
            setIsSaving(false);
            // Reset storage IDs to undefined (no change) for next edits
            if (avatarStorageId !== undefined) setAvatarStorageId(undefined);
            if (coverImageStorageId !== undefined) setCoverImageStorageId(undefined);
        }
    };

    return (
        <div className="max-w-3xl font-sans pb-12">
            <div className="flex items-center justify-between mb-8 sticky top-0 bg-white z-10 py-4 border-b border-transparent">
                <h1 className="text-3xl font-heading font-bold">{t("settings.editProfile.title")}</h1>
                <Button
                    disabled={isSaving || isUploading}
                    onClick={handleSave}
                    className="gap-2 bg-[#1a1a1a] text-white hover:bg-[#333] active:scale-95 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {t("settings.editProfile.saveChanges")}
                </Button>
            </div>

            <div className="space-y-10">

                {/* Cover & Avatar Section */}
                <div className="relative mb-16">
                    <input
                        type="file"
                        ref={coverInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, "cover")}
                    />
                    <input
                        type="file"
                        ref={avatarInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, "avatar")}
                    />

                    {/* Cover Image */}
                    <div className="h-48 w-full bg-gray-100 rounded-xl border border-border/40 relative group overflow-hidden">
                        {coverImageUrl ? (
                            <img src={coverImageUrl} alt="Cover" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-[#fcf8f3]" />
                        )}

                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/5">
                            <div className="flex gap-2">
                                <Button variant="secondary" size="sm" className="gap-2 bg-white shadow-sm" onClick={() => coverInputRef.current?.click()}>
                                    <Camera className="w-4 h-4" />
                                    {coverImageUrl ? t("settings.editProfile.change") : t("settings.editProfile.addCover")}
                                </Button>
                                {coverImageUrl && (
                                    <Button variant="destructive" size="sm" className="shadow-sm" onClick={() => handleRemoveImage("cover")}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Avatar */}
                    <div className="absolute -bottom-12 left-8">
                        <div className="relative group">
                            <Avatar className="w-24 h-24 border-4 border-white shadow-md bg-white cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
                                <AvatarImage src={avatarUrl || ""} className="object-cover" />
                                <AvatarFallback className="text-2xl font-heading bg-[#1a1a1a] text-white">
                                    {name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().substring(0, 2) : "BK"}
                                </AvatarFallback>
                            </Avatar>

                            <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center m-1 gap-2">
                                <div className="p-1.5 bg-white/20 rounded-full cursor-pointer hover:bg-white/40 transition-colors" onClick={() => avatarInputRef.current?.click()}>
                                    <Camera className="w-5 h-5 text-white" />
                                </div>
                                {avatarUrl && (
                                    <div className="p-1.5 bg-red-500/80 rounded-full cursor-pointer hover:bg-red-600 transition-colors" onClick={() => handleRemoveImage("avatar")}>
                                        <Trash2 className="w-5 h-5 text-white" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Basic Info Fields */}
                <div className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="name">{t("settings.editProfile.name")}</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            maxLength={100}
                        />
                        <div className="text-right text-xs text-muted-foreground">
                            {name.length}/100
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="username">{t("settings.editProfile.username")}</Label>
                        <Input
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            maxLength={42}
                            placeholder="username"
                        />
                        <div className="text-right text-xs text-muted-foreground">
                            {username.length}/42
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="bio">{t("settings.editProfile.bio")}</Label>
                        <Textarea
                            id="bio"
                            placeholder={t("settings.editProfile.noBio")}
                            className="min-h-[100px] resize-none"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            maxLength={200}
                        />
                        <div className="text-right text-xs text-muted-foreground">
                            {bio.length}/200
                        </div>
                    </div>
                </div>

                <div className="h-px bg-border/40"></div>

                {/* More details (Toggles) */}
                <div className="space-y-6">
                    <div>
                        <h3 className="font-heading font-bold text-lg">{t("settings.editProfile.moreDetails")}</h3>
                        <p className="text-sm text-muted-foreground">{t("settings.editProfile.moreDetailsDesc")}</p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-muted-foreground">
                                    <span className="font-bold text-xs">$</span>
                                </div>
                                <span className="font-medium">{t("settings.editProfile.totalEarned")}</span>
                            </div>
                            <Switch defaultChecked />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-muted-foreground">
                                    <MapPinIcon className="w-4 h-4" />
                                </div>
                                <span className="font-medium">{t("settings.editProfile.location")}</span>
                            </div>
                            <Switch defaultChecked />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-muted-foreground">
                                    <StoreIcon className="w-4 h-4" />
                                </div>
                                <span className="font-medium">{t("settings.editProfile.ownedStores")}</span>
                            </div>
                            <Switch defaultChecked />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-muted-foreground">
                                    <UsersIcon className="w-4 h-4" />
                                </div>
                                <span className="font-medium">{t("settings.editProfile.joinedCommunities")}</span>
                            </div>
                            <Switch defaultChecked />
                        </div>
                    </div>
                </div>

                <div className="h-px bg-border/40"></div>

                {/* Social links */}
                <div className="space-y-6">
                    <div>
                        <h3 className="font-heading font-bold text-lg">{t("settings.editProfile.socialLinks")}</h3>
                        <p className="text-sm text-muted-foreground">{t("settings.editProfile.socialLinksDesc")}</p>
                    </div>

                    {/* List of added socials */}
                    <div className="space-y-3">
                        {socialLinks.map((link, index) => (
                            <div key={index} className="flex items-center justify-between p-4 border border-border/60 rounded-xl bg-gray-50/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-foreground">
                                        {/* Simple icon mapping based on platform string */}
                                        {link.platform === 'Twitter' ? <Twitter className="w-5 h-5" /> :
                                            link.platform === 'Instagram' ? <Instagram className="w-5 h-5" /> :
                                                link.platform === 'Discord' ? <MessageCircle className="w-5 h-5" /> :
                                                    link.platform === 'Telegram' ? <Send className="w-5 h-5" /> :
                                                        link.platform === 'Youtube' ? <Youtube className="w-5 h-5" /> :
                                                            <div className="font-bold text-xs">{link.platform[0]}</div>}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{link.username}</span>
                                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 uppercase tracking-wide">{t("settings.editProfile.connected")}</span>
                                        </div>
                                        <div className="text-xs text-muted-foreground">{link.platform}</div>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm" className="h-8 border-border/60" onClick={() => handleRemoveSocial(index)}>{t("settings.editProfile.disconnect")}</Button>
                            </div>
                        ))}
                    </div>

                    {/* Add Socials Row */}
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium text-muted-foreground">{t("settings.editProfile.add")}</span>
                        <div className="flex items-center gap-2">
                            <SocialButton icon={Twitter} onClick={() => handleAddSocial('Twitter')} />
                            <SocialButton icon={Instagram} onClick={() => handleAddSocial('Instagram')} />
                            <SocialButton icon={MessageCircle} onClick={() => handleAddSocial('Discord')} />
                            <SocialButton icon={Send} onClick={() => handleAddSocial('Telegram')} />
                            <SocialButton icon={Youtube} onClick={() => handleAddSocial('Youtube')} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SocialButton({ icon: Icon, onClick }: any) {
    return (
        <button onClick={onClick} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-muted-foreground transition-colors">
            <Icon className="w-4 h-4" />
        </button>
    )
}

function MapPinIcon({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
        </svg>
    )
}

function StoreIcon({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
            <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
            <path d="M2 7h20" />
            <path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7" />
        </svg>
    )
}

function UsersIcon({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    )
}
