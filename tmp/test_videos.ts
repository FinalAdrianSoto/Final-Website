import fetch from "node-fetch";

async function run() {
  const host = "axq1xc3ltsso6f8k";
  const bases = ["Final Laying", "Final Walk", "Final Click"];
  
  for (const base of bases) {
    console.log("Checking base:", base);
    for (let k = 0; k <= 15; k++) {
      let suffix = "";
      for (let j = 0; j < k; j++) {
        suffix += " (1)";
      }
      const name = base + suffix + ".mp4";
      const encodedName = name
        .replace(/ /g, "%20")
        .replace(/\(/g, "%28")
        .replace(/\)/g, "%29");
      const url = `https://${host}.public.blob.vercel-storage.com/${encodedName}`;
      try {
        const res = await fetch(url, { method: "HEAD" });
         if (res.status === 200 || res.status === 206) {
           console.log(`  FOUND (k=${k}): ${name} size=${res.headers.get("content-length")}`);
         }
      } catch (e: any) {
         console.log(`  ERROR (k=${k}): ${name} : ${e.message}`);
      }
    }
  }
}

run();
