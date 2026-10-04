"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toggleFollow } from "@/lib/api";

interface FollowingUser {
  _id: string;
  publicId: string;
  name: string;
  bio?: string;
}

interface ProfileFollowingProps {
  followingUsers: FollowingUser[];
  token: string;
  setError: (err: string) => void;
  setData: React.Dispatch<React.SetStateAction<any>>;
  buttonClassForSmallScreen?: string;
}

export default function ProfileFollowing({
  followingUsers,
  token,
  setError,
  setData,
  buttonClassForSmallScreen
}: ProfileFollowingProps) {
  const [processingFollowPublicId, setProcessingFollowPublicId] = useState("");
  const followLockRef = useRef(false);

  async function handleUnfollow(publicId: string) {
    if (!token || followLockRef.current) {
      return;
    }

    followLockRef.current = true;
    setProcessingFollowPublicId(publicId);
    setError("");

    try {
      const result = await toggleFollow(publicId, token);

      if (!result.isFollowing) {
        setData((current: any) => {
          if (!current) return current;

          return {
            ...current,
            stats: {
              ...current.stats,
              following: Math.max(0, (current.stats.following || 0) - 1)
            },
            followingUsers: current.followingUsers.filter((user: any) => user.publicId !== publicId)
          };
        });
      }
    } catch (followError) {
      setError(followError instanceof Error ? followError.message : "Unable to update follow status.");
    } finally {
      followLockRef.current = false;
      setProcessingFollowPublicId("");
    }
  }

  return (
    <section className="section-card p-8 max-sm:p-5">
      <div className="mb-6">
        <h2 className="font-display text-3xl font-semibold text-ink">Following</h2>
        <p className="mt-2 text-sm leading-7 text-stone-600">Writers whose newest work appears in your reading circle.</p>
      </div>
      {followingUsers.length === 0 ? (
        <p className="rounded-2xl bg-[#f7f3ed] px-5 py-5 text-sm text-stone-600">You are not following anyone yet.</p>
      ) : (
        <div className="space-y-4">
          {followingUsers.map((user) => (
            <article
              key={user._id}
              className="rounded-[1.5rem] bg-[#f7f3ed] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Link href={`/u/${user.publicId}`} className="text-lg font-semibold text-ink transition hover:text-brand">
                    {user.name}
                  </Link>
                  <p className="mt-1 text-sm text-stone-600">{user.bio || "OrangeType community member"}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleUnfollow(user.publicId)}
                  disabled={processingFollowPublicId === user.publicId}
                  className={`secondary-action disabled:pointer-events-none disabled:opacity-60 ${buttonClassForSmallScreen || ''}`}
                >
                  {processingFollowPublicId === user.publicId ? "Updating..." : "Unfollow"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
