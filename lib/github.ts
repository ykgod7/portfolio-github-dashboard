import { GitHubUser } from "@/types/github";

export async function getUser(username: string): Promise<GitHubUser> {
  const res = await fetch(`https://api.github.com/users/${username}`);
  if (res.status === 404) throw new Error("그런 유저를 찾을 수 없어요.");
  if (!res.ok) throw new Error("데이터를 가져오지 못했어요.");
  return res.json();  
}