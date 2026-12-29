"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Link2,
  Lock,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { Avatar, Badge, SectionCard } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { updateUserProfile, uploadAvatar } from "@/services/api";
import { COMMON_TIMEZONES, getBrowserTimezone, safeAvatarSrc } from "@/lib/format";
import {
  AVATAR_SWATCHES,
  buildDiceBearUrl,
  getDefaultRoleAvatar,
  getRoleAvatarDefault,
  getRoleAvatarStyles,
  parseDiceBearUrl,
  randomAvatarSeed,
} from "@/lib/avatar";

export default function ProfileSettings() {
  const { profile, refreshProfile } = useAuth();
  const fileInputRef = useRef(null);

  const roleKey = (profile?.role || "student").toLowerCase();
  const isTeacher = roleKey === "teacher";
  const styles = useMemo(() => getRoleAvatarStyles(roleKey), [roleKey]);
  const roleDefault = useMemo(() => getRoleAvatarDefault(roleKey), [roleKey]);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    bio: "",
    skills: "",
    experience: "",
    timezone: getBrowserTimezone(),
    publicProfile: true,
  });

  // Instant local draft state for zero-lag avatar switching.
  const [savedAvatar, setSavedAvatar] = useState("");
  const [draftAvatar, setDraftAvatar] = useState("");
  const [avatarTab, setAvatarTab] = useState("create"); // "create" | "upload" | "link"
  const [genStyle, setGenStyle] = useState(roleDefault.style);
  const [genBg, setGenBg] = useState(roleDefault.bg);
  const [genSeed, setGenSeed] = useState("");
  const [candidateSeeds, setCandidateSeeds] = useState([]);
  const [urlInput, setUrlInput] = useState("");
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const rollCandidates = (baseSeed) => {
    const seeds = [];
    if (baseSeed) seeds.push(baseSeed);
    while (seeds.length < 6) {
      const next = randomAvatarSeed();
      if (!seeds.includes(next)) seeds.push(next);
    }
    setCandidateSeeds(seeds);
  };

  useEffect(() => {
    if (!profile) return;
    setForm({
      name: profile.name || "",
      phone: profile.phone || "",
      bio: profile.bio || "",
      skills: profile.skills || "",
      experience: profile.experience || "",
      timezone: profile.timezone || getBrowserTimezone(),
      publicProfile: roleKey !== "student" && profile.publicProfile !== false,
    });

    const currentUrl = profile.avatarUrl || "";
    setSavedAvatar(currentUrl);
    setDraftAvatar(currentUrl);

    const parsed = parseDiceBearUrl(currentUrl);
    const seedInit = parsed?.seed || profile.name || profile.id || "CodeCat";
    setGenStyle(parsed?.style && styles.some((s) => s.id === parsed.style) ? parsed.style : roleDefault.style);
    setGenBg(parsed?.bg && AVATAR_SWATCHES.some((s) => s.id === parsed.bg) ? parsed.bg : roleDefault.bg);
    setGenSeed(seedInit);
    setUrlInput(/^https?:\/\//i.test(currentUrl) && !parsed ? currentUrl : "");
    setCandidateSeeds((prev) => (prev.length ? prev : [
      seedInit,
      randomAvatarSeed(),
      randomAvatarSeed(),
      randomAvatarSeed(),
      randomAvatarSeed(),
      randomAvatarSeed(),
    ]));
  }, [profile, roleDefault.bg, roleDefault.style, styles]);

  const publicPath =
    // Student profiles are never public, so students get no link or sharing switch.
    profile?.id && isTeacher
      ? `/teachers/${profile.id}`
      : null;

  const avatarDirty = draftAvatar !== savedAvatar;

  const selectGenerated = (nextStyle, nextSeed, nextBg) => {
    const url = buildDiceBearUrl({ style: nextStyle, seed: nextSeed, bg: nextBg });
    setGenStyle(nextStyle);
    setGenSeed(nextSeed);
    setGenBg(nextBg);
    setDraftAvatar(url);
  };

  const handleShuffle = () => {
    const nextSeed = randomAvatarSeed();
    rollCandidates(nextSeed);
    selectGenerated(genStyle, nextSeed, genBg);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadAvatar(file);
      setDraftAvatar(url);
    } catch (err) {
      toast.error(err.message || "Could not load image");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handlePreviewLink = () => {
    const trimmed = urlInput.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      toast.error("Use an https:// image link");
      return;
    }
    setDraftAvatar(trimmed);
  };

  const handleSaveAvatar = async () => {
    const cleaned = draftAvatar ? safeAvatarSrc(draftAvatar) : "";
    if (draftAvatar && !cleaned) {
      toast.error("Invalid avatar");
      return;
    }
    setSavingAvatar(true);
    try {
      await updateUserProfile({ avatarUrl: cleaned || "" });
      setSavedAvatar(cleaned || "");
      await refreshProfile();
      toast.success("Avatar saved");
    } catch (err) {
      toast.error(err.message || "Save failed");
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleResetAvatar = () => {
    const defaultUrl = getDefaultRoleAvatar(roleKey, form.name || profile?.id || "CodeCat");
    const parsed = parseDiceBearUrl(defaultUrl);
    if (parsed) {
      setGenStyle(parsed.style);
      setGenBg(parsed.bg);
      setGenSeed(parsed.seed);
    }
    setDraftAvatar("");
    setUrlInput("");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUserProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        bio: form.bio.trim(),
        timezone: form.timezone,
        ...(isTeacher ? { skills: form.skills.trim(), experience: form.experience.trim() } : {}),
        publicProfile: Boolean(form.publicProfile),
      });
      await refreshProfile();
      toast.success("Saved");
    } catch (err) {
      toast.error(err.message || "Save failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCopyLink = async () => {
    if (!publicPath || typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${publicPath}`);
      toast.success("Copied");
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <Layout
      title="Profile"
      actions={
        publicPath && form.publicProfile ? (
          <Link href={publicPath} className="btn-secondary">
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            Public page
          </Link>
        ) : null
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 max-w-5xl">
        {/* Avatar Studio */}
        <div className="lg:col-span-5 space-y-5">
          <SectionCard>
            <div className="flex flex-col items-center text-center gap-4">
              <div className="relative">
                <Avatar
                  name={form.name || profile?.email}
                  src={draftAvatar}
                  role={roleKey}
                  seed={form.name || profile?.id}
                  size="2xl"
                  className={`ring-4 transition-all ${avatarDirty ? "ring-[#F9CEA8]" : "ring-[#FFF0E5]"}`}
                />
                {avatarDirty && (
                  <span
                    className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#C2410C] ring-2 ring-white"
                    aria-label="Unsaved avatar"
                  />
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-base font-semibold text-[#1F1B18] truncate max-w-[200px]">
                  {form.name || "Your name"}
                </span>
                <Badge variant={roleKey}>{roleKey}</Badge>
              </div>

              {/* Segmented Tabs */}
              <div
                role="tablist"
                aria-label="Avatar source"
                className="w-full grid grid-cols-3 p-1 rounded-xl bg-[#FAF7F2] border border-[#EFE9E0]"
              >
                {[
                  { id: "create", label: "Create" },
                  { id: "upload", label: "Upload" },
                  { id: "link", label: "Link" },
                ].map((t) => {
                  const active = avatarTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setAvatarTab(t.id)}
                      className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                        active
                          ? "bg-white text-[#1F1B18] shadow-sm border border-[#E6DFD5]"
                          : "text-[#665E57] hover:text-[#1F1B18]"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab: DiceBear Generator */}
              {avatarTab === "create" && (
                <div className="w-full space-y-4 text-left">
                  {/* Style pills */}
                  <div className="flex flex-wrap gap-1.5 justify-center">
                    {styles.map((s) => {
                      const active = genStyle === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => selectGenerated(s.id, genSeed || "CodeCat", genBg)}
                          aria-pressed={active}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                            active
                              ? "bg-[#1F1B18] text-white border-[#1F1B18]"
                              : "bg-white text-[#524B45] border-[#E6DFD5] hover:border-[#C9BFB0]"
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Background swatches */}
                  <div className="flex items-center justify-center gap-2.5">
                    {AVATAR_SWATCHES.map((swatch) => {
                      const active = genBg === swatch.id;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() => selectGenerated(genStyle, genSeed || "CodeCat", swatch.id)}
                          aria-label={swatch.label}
                          aria-pressed={active}
                          title={swatch.label}
                          style={{ backgroundColor: swatch.hex }}
                          className={`w-7 h-7 rounded-full border transition-transform flex items-center justify-center ${
                            active
                              ? "border-[#C2410C] ring-2 ring-[#C2410C]/25 scale-110"
                              : "border-[#D9CFC2] hover:scale-105"
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* 6 Live Candidates */}
                  <div className="grid grid-cols-6 gap-1.5">
                    {candidateSeeds.map((seed) => {
                      const candidateUrl = buildDiceBearUrl({ style: genStyle, seed, bg: genBg });
                      const selected = draftAvatar === candidateUrl;
                      return (
                        <button
                          key={seed}
                          type="button"
                          onClick={() => selectGenerated(genStyle, seed, genBg)}
                          aria-label={`Select look ${seed}`}
                          aria-pressed={selected}
                          className={`aspect-square rounded-xl p-0.5 border transition-all overflow-hidden bg-[#FAF7F2] ${
                            selected
                              ? "border-[#C2410C] ring-2 ring-[#C2410C]/25"
                              : "border-[#EFE9E0] hover:border-[#C9BFB0]"
                          }`}
                        >
                          <img
                            src={candidateUrl}
                            alt=""
                            loading="lazy"
                            className="w-full h-full rounded-[9px] object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Seed + Shuffle */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={genSeed}
                      onChange={(e) => selectGenerated(genStyle, e.target.value, genBg)}
                      placeholder="Custom seed"
                      aria-label="Avatar seed"
                      className="input-field py-2 text-sm flex-1"
                    />
                    <button
                      type="button"
                      onClick={handleShuffle}
                      className="btn-secondary py-2 px-3 shrink-0"
                      aria-label="Shuffle avatar"
                    >
                      <Shuffle className="w-4 h-4" aria-hidden="true" />
                      Shuffle
                    </button>
                  </div>
                </div>
              )}

              {/* Tab: Upload Photo */}
              {avatarTab === "upload" && (
                <div className="w-full">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                    aria-label="Choose photo"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-8 px-4 rounded-2xl border-2 border-dashed border-[#D9CFC2] bg-[#FAF7F2] hover:border-[#C2410C] hover:bg-[#FFF0E5]/50 transition-colors flex flex-col items-center gap-2 text-sm font-semibold text-[#1F1B18]"
                  >
                    <Camera className="w-5 h-5 text-[#C2410C]" aria-hidden="true" />
                    <span>{uploading ? "Optimizing..." : "Choose photo"}</span>
                  </button>
                </div>
              )}

              {/* Tab: Paste Link */}
              {avatarTab === "link" && (
                <div className="w-full flex items-center gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://..."
                    aria-label="Image URL"
                    className="input-field py-2 text-sm flex-1"
                  />
                  <button
                    type="button"
                    onClick={handlePreviewLink}
                    disabled={!urlInput.trim()}
                    className="btn-secondary py-2 px-3.5 shrink-0"
                  >
                    <Link2 className="w-4 h-4" aria-hidden="true" />
                    Preview
                  </button>
                </div>
              )}

              {/* Single Save / Reset Bar */}
              <div className="w-full pt-3 border-t border-[#EFE9E0] flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetAvatar}
                  disabled={savingAvatar || (!draftAvatar && !savedAvatar)}
                  className="btn-ghost px-3"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleSaveAvatar}
                  disabled={!avatarDirty || savingAvatar || uploading}
                  className="btn-primary flex-1 justify-center"
                >
                  {savingAvatar ? "Saving..." : avatarDirty ? "Save avatar" : "Saved"}
                </button>
              </div>
            </div>
          </SectionCard>

          {publicPath && (
            <SectionCard>
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#524B45] min-w-0">
                  {form.publicProfile ? (
                    <Globe className="w-4 h-4 text-[#166534] shrink-0" aria-hidden="true" />
                  ) : (
                    <Lock className="w-4 h-4 text-[#665E57] shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {form.publicProfile ? "Email & phone stay private" : "Hidden"}
                  </span>
                </div>
                {form.publicProfile && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={handleCopyLink} className="btn-secondary py-1.5 px-3 text-xs">
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy
                    </button>
                    <Link href={publicPath} className="btn-ghost py-1.5 px-2" aria-label="Open public profile">
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </SectionCard>
          )}
        </div>

        {/* Details */}
        <SectionCard className="lg:col-span-7" title="Details">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pf-name" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                  Name
                </label>
                <input
                  id="pf-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label htmlFor="pf-phone" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                  Phone
                </label>
                <input
                  id="pf-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pf-bio" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Bio
              </label>
              <textarea
                id="pf-bio"
                rows={4}
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                className="input-field resize-none"
              />
            </div>

            {isTeacher && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pf-skills" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                    Skills
                  </label>
                  <input
                    id="pf-skills"
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
                    placeholder="Python, Scratch, Math"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="pf-exp" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                    Experience
                  </label>
                  <input
                    id="pf-exp"
                    type="text"
                    value={form.experience}
                    onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
                    placeholder="4 years"
                    className="input-field"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="pf-timezone" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Timezone
              </label>
              <select
                id="pf-timezone"
                value={form.timezone}
                onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
                className="input-field"
              >
                {!COMMON_TIMEZONES.some((tz) => tz.value === form.timezone) && form.timezone && (
                  <option value={form.timezone}>{form.timezone}</option>
                )}
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>

            {publicPath && (
              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.publicProfile}
                  onChange={(e) => setForm((p) => ({ ...p, publicProfile: e.target.checked }))}
                  className="w-4 h-4 accent-[#C2410C]"
                />
                <span className="text-sm font-medium text-[#1F1B18]">Public profile</span>
              </label>
            )}

            <div className="pt-2 flex justify-end">
              <button type="submit" disabled={savingProfile} className="btn-primary w-full sm:w-auto justify-center">
                {savingProfile ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </SectionCard>
      </div>
    </Layout>
  );
}
