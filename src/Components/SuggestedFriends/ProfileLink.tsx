import { useContext, type ReactNode } from "react";
import { Link } from "react-router";
import { UserContext } from "../Context/UserContext";

export default function ProfileLink({ userId, children, className }: {
  userId: string;
  children: ReactNode;
  className?: string;
}) {
  const viewer = useContext(UserContext)?.UserDetails;
  const to = userId === (viewer?._id || viewer?.id)
    ? "/Profile"
    : `/Profile/${encodeURIComponent(userId)}`;
  return <Link to={to} className={className}>{children}</Link>;
}
