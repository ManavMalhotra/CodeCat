"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { SectionCard } from "@/components/ui";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import { TEACHER_EARNINGS_UI } from "@/lib/features";
import { updatePlatformSettings } from "@/services/api";
import { changePassword } from "@/services/firebase";

export default function AdminSettings() {
  const { config, setConfigLocal } = usePlatformConfig();
  const [settings, setSettings] = useState({
    platformName: config.platformName || "CodeCat",
    supportEmail: config.supportEmail || "support@codecatjunior.com",
    currency: config.currency || "INR",
    defaultTeacherRate: config.defaultTeacherRate ?? 500,
    maxCoursePrice: config.maxCoursePrice ?? 50000,
    platformFee: config.platformFee ?? 15,
    maintenanceMode: Boolean(config.maintenanceMode),
    teacherEarningsEnabled: config.teacherEarningsEnabled !== false,
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    setSettings({
      platformName: config.platformName || "CodeCat",
      supportEmail: config.supportEmail || "support@codecatjunior.com",
      currency: config.currency || "INR",
      defaultTeacherRate: config.defaultTeacherRate ?? 500,
      maxCoursePrice: config.maxCoursePrice ?? 50000,
      platformFee: config.platformFee ?? 15,
      maintenanceMode: Boolean(config.maintenanceMode),
      teacherEarningsEnabled: config.teacherEarningsEnabled !== false,
    });
  }, [config]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const payload = {
        platformName: settings.platformName.trim() || "CodeCat",
        supportEmail: settings.supportEmail.trim(),
        currency: settings.currency,
        defaultTeacherRate: Number(settings.defaultTeacherRate) || 0,
        maxCoursePrice: Number(settings.maxCoursePrice) || 0,
        platformFee: Number(settings.platformFee) || 0,
        maintenanceMode: Boolean(settings.maintenanceMode),
        teacherEarningsEnabled: Boolean(settings.teacherEarningsEnabled),
      };
      const res = await updatePlatformSettings(payload);
      setConfigLocal(res?.data || payload);
      toast.success("Platform settings saved");
    } catch (err) {
      toast.error(err.message || "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!pwd.currentPassword || !pwd.newPassword || !pwd.confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (pwd.newPassword !== pwd.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    setSavingPwd(true);
    try {
      await changePassword(pwd.currentPassword, pwd.newPassword);
      toast.success("Password updated");
      setPwd({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.message || "Failed to change password");
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <Layout
      title="Settings"
      subtitle="Platform currency, pricing limits, and admin security"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 max-w-5xl">
        <SectionCard
          className="lg:col-span-7"
          title="Platform configuration"
          description="Saved to Firestore and applied across Student, Teacher, and Admin dashboards."
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="st-name" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                  Platform name
                </label>
                <input id="st-name" name="platformName" value={settings.platformName} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label htmlFor="st-email" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                  Support email
                </label>
                <input id="st-email" type="email" name="supportEmail" value={settings.supportEmail} onChange={handleChange} className="input-field" required />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="st-currency" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                  Currency
                </label>
                <select id="st-currency" name="currency" value={settings.currency} onChange={handleChange} className="input-field">
                  <option value="INR">INR (₹) — Indian Rupee</option>
                  <option value="USD">USD ($) — US Dollar</option>
                </select>
              </div>
              {TEACHER_EARNINGS_UI && (
                <div>
                  <label htmlFor="st-rate" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                    Default teacher rate / class ({settings.currency === "USD" ? "$" : "₹"})
                  </label>
                  <input id="st-rate" type="number" min="0" name="defaultTeacherRate" value={settings.defaultTeacherRate} onChange={handleChange} className="input-field tabular-nums" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="st-max" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                  Max course price ({settings.currency === "USD" ? "$" : "₹"})
                </label>
                <input id="st-max" type="number" min="0" name="maxCoursePrice" value={settings.maxCoursePrice} onChange={handleChange} className="input-field tabular-nums" />
              </div>
              <div>
                <label htmlFor="st-fee" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                  Platform fee (%)
                </label>
                <input id="st-fee" type="number" min="0" max="50" name="platformFee" value={settings.platformFee} onChange={handleChange} className="input-field tabular-nums" />
              </div>
            </div>

            {TEACHER_EARNINGS_UI && (
              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] cursor-pointer">
                <input
                  type="checkbox"
                  name="teacherEarningsEnabled"
                  checked={settings.teacherEarningsEnabled}
                  onChange={handleChange}
                  className="mt-0.5 w-4 h-4 accent-[#C2410C]"
                />
                <div>
                  <div className="text-sm font-medium text-[#1F1B18]">Enable teacher earnings</div>
                  <p className="text-xs text-[#665E57]">
                    When turned off, the Earnings page, sidebar link, and dashboard card are hidden for all teachers. You can also override individual teachers under Users.
                  </p>
                </div>
              </label>
            )}

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] cursor-pointer">
              <input
                type="checkbox"
                name="maintenanceMode"
                checked={settings.maintenanceMode}
                onChange={handleChange}
                className="mt-0.5 w-4 h-4 accent-[#C2410C]"
              />
              <div>
                <div className="text-sm font-medium text-[#1F1B18]">Maintenance mode flag</div>
                <p className="text-xs text-[#665E57]">
                  Stores the maintenance flag in platform settings for downstream clients.
                </p>
              </div>
            </label>

            <div className="pt-2 flex justify-end">
              <button type="submit" disabled={savingSettings} className="btn-primary">
                {savingSettings ? "Saving..." : "Save settings"}
              </button>
            </div>
          </form>
        </SectionCard>

        <SectionCard className="lg:col-span-5" title="Security" description="Update your admin password">
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label htmlFor="pw-old" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Current password
              </label>
              <input
                id="pw-old"
                type="password"
                value={pwd.currentPassword}
                onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="pw-new" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                New password
              </label>
              <input
                id="pw-new"
                type="password"
                value={pwd.newPassword}
                onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="pw-conf" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Confirm new password
              </label>
              <input
                id="pw-conf"
                type="password"
                value={pwd.confirmPassword}
                onChange={(e) => setPwd((p) => ({ ...p, confirmPassword: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div className="pt-2 flex justify-end">
              <button type="submit" disabled={savingPwd} className="btn-secondary">
                {savingPwd ? "Updating..." : "Update password"}
              </button>
            </div>
          </form>
        </SectionCard>
      </div>
    </Layout>
  );
}
