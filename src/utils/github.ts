// 作品集数据：构建时从 GitHub API 拉取公开仓库信息。
// 你的网络环境访问 GitHub 不稳定，所以必须有「离线快照」兜底：
// CI 环境（GitHub 的服务器上）API 一定可达，用实时数据；
// 本地开发拉不到时，自动退回 src/data/projects.json 里的快照。
import fallback from '../data/projects.json';

export async function getProjects() {
  try {
    const res = await fetch(
      'https://api.github.com/users/didadida7747/repos?per_page=100&sort=updated',
      {
        headers: {
          'User-Agent': 'personal-blog-build', // GitHub API 要求带 UA
          Accept: 'application/vnd.github+json',
        },
        signal: AbortSignal.timeout(8000), // 8 秒拿不到就放弃，别让构建卡死
      }
    );
    if (!res.ok) throw new Error(`GitHub API HTTP ${res.status}`);

    const repos = await res.json();
    return {
      source: 'api' as const,
      repos: repos
        .filter((r) => !r.fork && r.name !== 'hello-world') // 排除 fork 和练手仓库
        .map((r) => ({
          name: r.name,
          description: r.description ?? '',
          language: r.language,
          stars: r.stargazers_count,
          url: r.html_url,
          updatedAt: String(r.updated_at).slice(0, 10),
        })),
    };
  } catch (err) {
    console.warn('[projects] GitHub API 不可达，使用本地快照数据：', err.message);
    return { source: 'fallback' as const, repos: fallback.repos };
  }
}
