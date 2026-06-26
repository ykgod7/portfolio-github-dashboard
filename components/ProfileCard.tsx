import { GitHubUser } from "@/types/github";

interface ProfileCardProps {
  user: GitHubUser;
}

export default function ProfileCard({ user }: ProfileCardProps) {
  return (
    <div>
      <div className="avatar-container">
        <img src={user.avatar_url} alt={user.login} />
      </div>

      <div className="user-info">
        <h2>{user.name ?? user.login}</h2>
        <p>{user.login}</p>
        {user.bio && <p>{user.bio}</p>}
        <p>{user.followers} {user.following} {user.public_repos}</p>
      </div>
    </div>
  );
};