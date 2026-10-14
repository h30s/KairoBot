export async function persistScreenshotBuffer(
  buffer: Buffer,
  contextKey: string,
): Promise<string | undefined> {
  const { randomUUID } = await import("node:crypto");
  const { mkdir, writeFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  const { getLocalScreenshotsDir, getStoragePublicUrl, uploadStorageObject } =
    await import("@kairobot/db");

  const uniqueId = randomUUID();
  const hasSupabaseStorage = Boolean(
    process.env.SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY),
  );

  if (hasSupabaseStorage) {
    try {
      const bucket =
        process.env.SUPABASE_STORAGE_BUCKET || "conversation-attachments";
      const storagePath = `screenshots/${contextKey}/${uniqueId}.jpg`;
      const { error: uploadError } = await uploadStorageObject({
        bucket,
        path: storagePath,
        fileBody: buffer,
        contentType: "image/jpeg",
        upsert: true,
      });
      if (!uploadError) {
        const { data: publicUrlData } = getStoragePublicUrl(
          bucket,
          storagePath,
        );
        if (publicUrlData?.publicUrl) {
          return publicUrlData.publicUrl;
        }
      }
    } catch (storageErr) {
      console.warn(
        "Failed to upload screenshot to Supabase storage:",
        storageErr,
      );
    }
  }

  try {
    const localDir = getLocalScreenshotsDir();
    await mkdir(localDir, { recursive: true });
    const filename = `${uniqueId}.jpg`;
    await writeFile(join(localDir, filename), buffer);
    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.BETTER_AUTH_URL ||
      `http://localhost:${process.env.PORT ?? "3001"}`
    ).replace(/\/$/, "");
    return `${apiBase}/api/screenshots/${filename}`;
  } catch (localErr) {
    console.warn("Failed to save local screenshot fallback:", localErr);
    return undefined;
  }
}
