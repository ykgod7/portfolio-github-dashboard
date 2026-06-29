"use client"

import { useState } from "react";
import { getUser } from "@/lib/github";
import { GitHubUser } from "@/types/github";
import SearchBar from "@/components/SearchBar";
import ProfileCard from "@/components/ProfileCard";

export default function Home() {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch() {
    if (!username.trim()) return;

    setLoading(true);
    setError("");
    setUser(null);

    try {
      const data = await getUser(username.trim());
      setUser(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-bold">GitHub 활동 대시보드</h1>
      <SearchBar value={username} onChange={setUsername} onSearch={handleSearch} />

      {loading && <p>로딩 중...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {user && <ProfileCard user={user} />}
    </main>
  );
}
