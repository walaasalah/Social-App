import type { LoaderFunctionArgs } from "react-router";
import { GetPublicProfile, GetUserPosts } from "../../Services/Profile.services";

export async function loadPublicProfile({ params, request }: LoaderFunctionArgs) {
  const { userId } = params;
  if (!userId) throw new Response(null, { status: 404 });
  const [user, posts] = await Promise.all([
    GetPublicProfile(userId, request.signal),
    GetUserPosts(userId, request.signal),
  ]);
  return { user, posts, userId };
}
