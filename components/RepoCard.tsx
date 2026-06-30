import { GitHubRepo } from "@/types/github";

interface RepoCardProps {
  repo: GitHubRepo;
}

export default function RepoCard({ repo }: RepoCardProps) {
  return (
    <div>
      <h3><a href={repo.html_url} target="_blank" rel="noopener noreferrer">{repo.name}</a></h3>
      {repo.description &&<p>{repo.description}</p>}
      {repo.language && <p>{repo.language}</p>}
      <p>⭐ {repo.stargazers_count}</p>
    </div>
  );
}