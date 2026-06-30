import { GitHubRepo } from "@/types/github";
import RepoCard from "@/components/RepoCard";


interface RepoListProps {
  repos: GitHubRepo[];
}

export default function RepoList({ repos }: RepoListProps) {
  return (
    <div>
      {repos.map((repo) => <RepoCard key={repo.id} repo={repo} />)}
    </div>
  );
}