import { randomUUID } from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { BlobServiceClient } from "@azure/storage-blob";
import { authOptions } from "@/lib/auth";

const allowedExt = new Set([".stl", ".obj", ".glb", ".gltf"]);
const maxBytes = 50 * 1024 * 1024;
const azureConnectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const azureContainerName = process.env.AZURE_STORAGE_CONTAINER_NAME;
const azureAccountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;

export const runtime = "nodejs";

async function uploadToAzure(buffer: Buffer, fileName: string, contentType: string) {
  if (!azureConnectionString || !azureContainerName || !azureAccountName) {
    return null;
  }

  try {
    const blobServiceClient = BlobServiceClient.fromConnectionString(azureConnectionString);
    const containerClient = blobServiceClient.getContainerClient(azureContainerName);

    await containerClient.createIfNotExists({ access: "blob" });

    const blockBlobClient = containerClient.getBlockBlobClient(fileName);
    await blockBlobClient.uploadData(buffer, {
      blobHTTPHeaders: {
        blobContentType: contentType,
        blobContentDisposition: "inline",
      },
    });

    return `https://${azureAccountName}.blob.core.windows.net/${azureContainerName}/${fileName}`;
  } catch (error) {
    console.error("Azure upload failed, switching to local storage fallback", error);
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    if (file.size > maxBytes) {
      return NextResponse.json({ error: "File too large (max 50MB)" }, { status: 413 });
    }

    const extension = path.extname(file.name).toLowerCase();
    const contentType = file.type || "application/octet-stream";

    if (!allowedExt.has(extension)) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${randomUUID()}${extension}`;
    const azureUrl = await uploadToAzure(buffer, fileName, contentType);

    if (azureUrl) {
      return NextResponse.json({
        fileUrl: azureUrl,
        format: extension.replace(".", ""),
      });
    }

    const uploadsPath = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsPath, { recursive: true });
    await writeFile(path.join(uploadsPath, fileName), buffer, { flag: "wx" });

    return NextResponse.json({
      fileUrl: `/uploads/${fileName}`,
      format: extension.replace(".", ""),
    });
  } catch (error) {
    console.error("Upload endpoint failed", error);
    return NextResponse.json({ error: "Upload service failed" }, { status: 500 });
  }
}
