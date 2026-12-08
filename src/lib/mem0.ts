import { promises as fs } from "fs";
import path from "path";

const MEM_FILE = process.env.VERCEL
  ? "/tmp/narmada-data/memories.json"
  : path.join(process.cwd(), "data", "memories.json");
const MEM0_USER_ID = "jabalpur-narmada-intelligence";

interface LocalMemory {
  text: string;
  createdAt: string;
}

async function saveLocalMemory(text: string) {
  try {
    await fs.mkdir(path.dirname(MEM_FILE), { recursive: true });
    let list: LocalMemory[] = [];
    try {
      list = JSON.parse(await fs.readFile(MEM_FILE, "utf-8"));
    } catch {
      list = [];
    }
    list.unshift({ text, createdAt: new Date().toISOString() });
    await fs.writeFile(MEM_FILE, JSON.stringify(list.slice(0, 50), null, 2), "utf-8");
  } catch {
    // ignore local memory write errors
  }
}

async function readLocalMemories(): Promise<string[]> {
  try {
    const list = JSON.parse(await fs.readFile(MEM_FILE, "utf-8")) as LocalMemory[];
    return list.slice(0, 6).map((m) => m.text);
  } catch {
    return [];
  }
}

export async function addReportMemory(fact: string): Promise<boolean> {
  await saveLocalMemory(fact);

  const apiKey = process.env.MEM0_API_KEY;
  if (!apiKey) return false;

  try {
    const res = await fetch("https://api.mem0.ai/v1/memories/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${apiKey}`,
      },
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: fact,
          },
        ],
        user_id: MEM0_USER_ID,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function searchNarmadaMemories(query: string): Promise<{
  memories: string[];
  source: "mem0" | "local";
}> {
  const apiKey = process.env.MEM0_API_KEY;
  if (apiKey) {
    try {
      const res = await fetch("https://api.mem0.ai/v1/memories/search/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${apiKey}`,
        },
        body: JSON.stringify({
          query,
          user_id: MEM0_USER_ID,
          limit: 5,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as Array<{ memory?: string }>;
        const memories = Array.isArray(data)
          ? data.map((d) => d.memory).filter((m): m is string => Boolean(m))
          : [];
        if (memories.length > 0) {
          return { memories, source: "mem0" };
        }
      }
    } catch {
      // fallback to local memories
    }
  }

  return {
    memories: await readLocalMemories(),
    source: "local",
  };
}
