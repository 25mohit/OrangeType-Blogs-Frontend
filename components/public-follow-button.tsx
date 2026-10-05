"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getFollowStatus, toggleFollow } from "@/lib/api";
import { useToast } from "@/components/toast-provider";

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
  const toast = useToast();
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

    try {
      const result = await toggleFollow(publicId, token);
      setIsFollowing(result.isFollowing);
      setFollowersCount(result.followersCount);
      toast.success(result.isFollowing ? "You are now following this writer." : "Writer unfollowed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update follow status.");
    } finally {
      actionLockRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {followersCount > 0 && <p className="text-sm text-stone-600">{followersCount.toLocaleString()} {followersCount === 1 ? "follower" : "followers"}</p>}
      {canFollow && (
        <button
          type="button"
          onClick={handleFollowToggle}
          disabled={isLoading}
          className="primary-action min-h-10 px-5"
        >
          {isLoading ? "Please wait..." : isFollowing ? "Unfollow" : "Follow"}
        </button>
      )}
    </div>
  );
}
