"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, UserMinus } from "lucide-react";
import { toggleFollow } from "@/lib/api";
import type { ProfileResponse, PublicUser } from "@/lib/types";
import { useToast } from "@/components/toast-provider";

interface ProfileFollowingProps {
  followingUsers: PublicUser[];
  token: string;
  setData: React.Dispatch<React.SetStateAction<ProfileResponse | null>>;
}

export default function ProfileFollowing({ followingUsers, token, setData }: ProfileFollowingProps) {
  const [processingId, setProcessingId] = useState("");
  const lockRef = useRef(false);
  const toast = useToast();

  async function handleUnfollow(publicId: string) {
    if (!token || lockRef.current) return;
    lockRef.current = true;
    setProcessingId(publicId);
    try {
      const result = await toggleFollow(publicId, token);
      if (!result.isFollowing) {
        setData((current) => current ? {
          ...current,
          stats: { ...current.stats, following: Math.max(0, (current.stats.following || 0) - 1) },
          followingUsers: current.followingUsers.filter((user) => user.publicId !== publicId),
        } : current);
      }
      toast.success("Writer removed from your following list.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update follow status.");
    } finally {
      lockRef.current = false;
      setProcessingId("");
    }
  }

  return (
    <section>
      <header className="py-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">Your network</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-stone-950 sm:text-4xl">Writers you follow</h2>
        <p className="mt-2 text-sm leading-7 text-stone-500">Keep up with people whose work you value.</p>
      </header>
      {followingUsers.length === 0 ? (
        <div className="bg-stone-50 px-6 py-16 text-center text-sm text-stone-500">You are not following anyone yet.</div>
      ) : (
        <div className="grid border-y border-stone-200 md:grid-cols-2">
          {followingUsers.map((user) => (
            <article key={user._id} className="flex items-start gap-4 border-b border-stone-200 py-7 md:odd:pr-8 md:even:pl-8">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-orange-100 text-orange-800">
                {user.avatar ? <Image src={user.avatar} alt="" fill sizes="56px" className="object-cover" /> : <span className="flex h-full w-full items-center justify-center font-display text-lg font-bold">{user.name.slice(0, 2).toUpperCase()}</span>}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/u/${user.publicId}`} className="inline-flex items-center gap-1.5 text-lg font-bold text-stone-950 hover:text-orange-700">{user.name} <ArrowUpRight className="h-4 w-4" /></Link>
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-stone-500">{user.bio || "OrangeType community writer"}</p>
                <button type="button" onClick={() => handleUnfollow(user.publicId)} disabled={processingId === user.publicId} className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-stone-400 hover:text-rose-600 disabled:opacity-50">
                  <UserMinus className="h-4 w-4" /> {processingId === user.publicId ? "Updating…" : "Unfollow"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
