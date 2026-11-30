"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";

interface SocialPostRow {
  id: string;
  platform: string;
  title: string;
  caption: string;
  scheduled_for: string;
  status: string;
}

interface AdCampaignRow {
  id: string;
  platform: string;
  name: string;
  budget: number;
  spend: number;
  impressions: number;
  clicks: number;
  leads_generated: number;
  status: string;
}

export function SocialAdsClient() {
  const [posts, setPosts] = useState<SocialPostRow[]>([]);
  const [ads, setAds] = useState<AdCampaignRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [postPlatform, setPostPlatform] = useState("LinkedIn");
  const [postTitle, setPostTitle] = useState("");
  const [postCaption, setPostCaption] = useState("");
  const [scheduledFor, setScheduledFor] = useState("2026-12-10T10:00");

  const [adPlatform, setAdPlatform] = useState("LinkedIn Ads");
  const [adName, setAdName] = useState("");
  const [adBudget, setAdBudget] = useState("15000");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/thrive/social-ads");
      const json = (await res.json()) as {
        posts?: SocialPostRow[];
        ads?: AdCampaignRow[];
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "Failed to load Social & Ads.");
        return;
      }
      setPosts(json.posts ?? []);
      setAds(json.ads ?? []);
    } catch {
      setError("Network error while loading Social & Ads.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/social-ads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "post",
        platform: postPlatform,
        title: postTitle,
        caption: postCaption,
        scheduledFor: new Date(scheduledFor).toISOString(),
      }),
    });
    if (res.ok) {
      setPostTitle("");
      setPostCaption("");
      setSuccess("Social post scheduled to content calendar.");
      await loadData();
    }
  }

  async function handleCreateAd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/social-ads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "ad",
        platform: adPlatform,
        name: adName,
        budget: Number(adBudget) || 0,
      }),
    });
    if (res.ok) {
      setAdName("");
      setSuccess("Ad campaign created (pending budget approval if > ₹0).");
      await loadData();
    }
  }

  async function handleStatus(kind: "post" | "ad", id: string, status: string) {
    const res = await fetch("/api/thrive/social-ads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, status }),
    });
    if (res.ok) {
      setSuccess(`Updated ${kind} status to ${status}.`);
      await loadData();
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={handleCreatePost} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">Create Social Content</h2>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Social Platform"
              value={postPlatform}
              onChange={(e) => setPostPlatform(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="LinkedIn">LinkedIn</option>
              <option value="Instagram">Instagram</option>
              <option value="YouTube">YouTube</option>
              <option value="X">X</option>
            </select>
            <input
              type="datetime-local"
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Post Title"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <textarea
            rows={2}
            required
            placeholder="Caption..."
            value={postCaption}
            onChange={(e) => setPostCaption(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button type="submit" className="rounded-lg bg-blue-900 px-4 py-1.5 text-xs font-medium text-white">
            + Schedule Post
          </button>
        </form>

        <form onSubmit={handleCreateAd} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">Create Advertising Campaign</h2>
          <select
            aria-label="Ad Platform"
            value={adPlatform}
            onChange={(e) => setAdPlatform(e.target.value)}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
          >
            <option value="LinkedIn Ads">LinkedIn Ads</option>
            <option value="Meta Ads">Meta Ads</option>
            <option value="Google Ads">Google Ads</option>
          </select>
          <input
            type="text"
            required
            placeholder="Ad Campaign Name"
            value={adName}
            onChange={(e) => setAdName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <input
            type="number"
            min={0}
            placeholder="Budget (₹)"
            value={adBudget}
            onChange={(e) => setAdBudget(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button type="submit" className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-medium text-white">
            + Create Ad Campaign
          </button>
        </form>
      </div>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Social & Ads Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading social calendar & ad metrics..." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Content Calendar ({posts.length})</h3>
            {posts.length === 0 ? (
              <EmptyState title="No Posts" description="Schedule a post above." />
            ) : (
              <ul className="space-y-2 text-xs">
                {posts.map((p) => (
                  <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5">
                    <div>
                      <p className="font-medium text-slate-900">
                        [{p.platform}] {p.title}
                      </p>
                      <p className="text-slate-500">{p.status}</p>
                    </div>
                    {p.status === "Draft" ? (
                      <button
                        type="button"
                        onClick={() => void handleStatus("post", p.id, "Approved")}
                        className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-800"
                      >
                        Approve
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Ad Performance ({ads.length})</h3>
            {ads.length === 0 ? (
              <EmptyState title="No Ad Campaigns" description="Create an ad campaign above." />
            ) : (
              <ul className="space-y-2 text-xs">
                {ads.map((a) => (
                  <li key={a.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5">
                    <div>
                      <p className="font-medium text-slate-900">
                        [{a.platform}] {a.name}
                      </p>
                      <p className="text-slate-500">
                        Budget: ₹{a.budget.toLocaleString()} • Leads: {a.leads_generated} • {a.status}
                      </p>
                    </div>
                    {a.status === "Pending Approval" ? (
                      <button
                        type="button"
                        onClick={() => void handleStatus("ad", a.id, "Active")}
                        className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-800"
                      >
                        Approve Budget
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
