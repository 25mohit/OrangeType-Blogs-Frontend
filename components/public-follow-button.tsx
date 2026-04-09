"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getFollowStatus, toggleFollow } from "@/lib/api";

type PublicFollowButtonProps = {
  publicId: string;
  initialFollowers: number;
};

export function PublicFollowButton({ publicId, initialFollowers }: PublicFollowButtonProps) {
  const router = useRouter();
  const [followersCount, setFollowersCount] = useState(initialFollowers);
  const [isFollowing, setIsFollowing] = useState(false);
  const [canFollow, setCanFollow] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const actionLockRef = useRef(false);

  useEffect(() => {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      return;
    }
    const authToken = token;

    async function loadStatus() {
      try {
        const status = await getFollowStatus(publicId, authToken);
        setIsFollowing(status.isFollowing);
        setCanFollow(status.canFollow);
        setFollowersCount(status.followersCount);
      } catch {
        // Keep initial values.
      }
    }

    loadStatus();
  }, [publicId]);

  async function handleFollowToggle() {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!canFollow || actionLockRef.current || isLoading) {
      return;
    }

    actionLockRef.current = true;
    setIsLoading(true);
    setMessage("");

    try {
      const result = await toggleFollow(publicId, token);
      setIsFollowing(result.isFollowing);
      setFollowersCount(result.followersCount);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to update follow status.");
    } finally {
      actionLockRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3 sm:items-end">
      <p className="text-sm text-slate-600">Followers: {followersCount}</p>
      {canFollow && (
        <button
          type="button"
          onClick={handleFollowToggle}
          disabled={isLoading}
          className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60"
        >
          {isLoading ? "Please wait..." : isFollowing ? "Unfollow" : "Follow"}
        </button>
      )}
      {message && <p className="text-sm text-rose-600">{message}</p>}
    </div>
  );
}
