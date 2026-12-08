import axios from "axios";
import { useContext, useRef, useState } from "react";
import { ArrowLeft, UserPlus, UserRound } from "lucide-react";
import {
  Link, Navigate, useLoaderData, useNavigate, useRevalidator, useRouteError,
} from "react-router";
import { UserContext } from "../../Components/Context/UserContext";
import PostCard from "../../Components/PostCard/PostCard";
import { FollowUser } from "../../Services/Friends.service";
import type { loadPublicProfile } from "./publicProfile.loader";

export function PublicProfileError() {
  const error = useRouteError();
  const missing = axios.isAxiosError(error) && error.response?.status === 404;
  const { revalidate, state } = useRevalidator();
  return (
    <div role="alert" className="rounded-xl bg-white p-6 text-slate-800">
      <p>{missing ? "This profile could not be found." : "Could not load this profile."}</p>
      <div className="mt-3 flex gap-4 text-sm font-semibold text-blue-700">
        <Link to="/Feed">Back to feed</Link>
        {!missing && <button type="button" disabled={state === "loading"} onClick={() => void revalidate()}>Retry</button>}
      </div>
    </div>
  );
}

export default function PublicProfile() {
  const { user, posts, userId } = useLoaderData<typeof loadPublicProfile>();
  const context = useContext(UserContext);
  const viewer = context?.UserDetails;
  if (viewer && (viewer._id || viewer.id) === userId) return <Navigate to="/Profile" replace />;
  return <ProfileContent key={userId} userId={userId} user={user} posts={posts} />;
}

function ProfileContent({ user, posts, userId }: Awaited<ReturnType<typeof loadPublicProfile>>) {
  const navigate = useNavigate();
  const { revalidate } = useRevalidator();
  const context = useContext(UserContext);
  const following = context?.UserDetails?.following?.includes(userId) ?? false;
  const pending = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function toggleFollow() {
    if (!context?.UserDetails || pending.current) return;
    pending.current = true;
    setSaving(true);
    setError("");
    try {
      const { data } = await FollowUser(userId);
      const nextFollowing = typeof data.data?.following === "boolean" ? data.data.following : !following;
      context.setUserDetails((current) => {
        if (!current) return current;
        const ids = current.following ?? [];
        if (ids.includes(userId) === nextFollowing) return current;
        return {
          ...current,
          following: nextFollowing ? [...ids, userId] : ids.filter((id) => id !== userId),
          followingCount: Math.max(0, (current.followingCount ?? ids.length) + (nextFollowing ? 1 : -1)),
        };
      });
      void revalidate();
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : null;
      setError(message || "Could not update your follow status. Please try again.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate("/Feed")}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back
      </button>
      <header className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div aria-hidden="true" className="h-36 bg-linear-to-r from-slate-900 via-[#25476a] to-[#5585aa] sm:h-48" />
        <div className="relative mx-4 -mt-12 flex flex-wrap items-end gap-4 rounded-2xl bg-white/95 px-4 pb-7 pt-4 sm:mx-5">
          {user.photo ? (
            <img src={user.photo} alt="" className="size-20 rounded-full border-4 border-white object-cover shadow-sm sm:size-24" />
          ) : (
            <span className="grid size-20 place-items-center rounded-full bg-blue-50 text-blue-600 sm:size-24"><UserRound aria-hidden="true" /></span>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="wrap-break-word text-2xl font-bold text-slate-950">{user.name}</h1>
            {user.username && <p className="text-sm text-slate-600">@{user.username.replace(/^@/, "")}</p>}
          </div>
          <button
            type="button"
            aria-pressed={following}
            disabled={saving || !context?.UserDetails}
            onClick={toggleFollow}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <UserPlus size={16} aria-hidden="true" />
            {saving ? "Updating..." : following ? "Following" : "Follow"}
          </button>
          {error && <p role="alert" className="w-full text-sm text-red-600">{error}</p>}
        </div>
      </header>
      <section aria-label="User posts">
        {posts.length ? (
          posts.map((post) => <PostCard key={`${post._id}:${post.sharesCount}`} post={post} onShared={() => void revalidate()} />)
        ) : (
          <p className="rounded-xl bg-white p-6 text-center text-sm text-slate-600">No posts to display.</p>
        )}
      </section>
    </div>
  );
}
