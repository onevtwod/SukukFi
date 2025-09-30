import { PinataSDK } from '@pinata/sdk';
import crypto from 'crypto';

// Initialize Pinata client
const pinata = new PinataSDK({
    pinataApiKey: process.env.PINATA_API_KEY!,
    pinataSecretApiKey: process.env.PINATA_SECRET_KEY!,
});

export interface UploadResult {
    ipfsHash: string;
    fileHash: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
}

// Generate file hash for verification
export function generateFileHash(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
}

// Upload file to IPFS via Pinata
export async function uploadToIPFS(
    file: File,
    metadata: {
        ventureId?: string;
        type: 'bank_statement' | 'receipt' | 'evidence';
        description?: string;
    }
): Promise<UploadResult> {
    try {
        // Convert File to Buffer
        const buffer = Buffer.from(await file.arrayBuffer());

        // Generate file hash
        const fileHash = generateFileHash(buffer);

        // Create Pinata metadata
        const pinataMetadata = {
            name: file.name,
            keyvalues: {
                ventureId: metadata.ventureId || '',
                type: metadata.type,
                description: metadata.description || '',
                uploadedAt: new Date().toISOString(),
            }
        };

        // Upload to Pinata
        const result = await pinata.upload.buffer({
            buffer,
            options: {
                pinataMetadata,
                pinataOptions: {
                    cidVersion: 1,
                }
            }
        });

        return {
            ipfsHash: result.IpfsHash,
            fileHash,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type,
        };
    } catch (error) {
        console.error('Error uploading to IPFS:', error);
        throw new Error('Failed to upload file to IPFS');
    }
}

// Upload multiple files
export async function uploadMultipleFiles(
    files: File[],
    metadata: {
        ventureId?: string;
        type: 'bank_statement' | 'receipt' | 'evidence';
    }
): Promise<UploadResult[]> {
    const uploadPromises = files.map(file =>
        uploadToIPFS(file, { ...metadata, description: `Receipt ${file.name}` })
    );

    return Promise.all(uploadPromises);
}

// Retrieve file from IPFS
export async function getFileFromIPFS(ipfsHash: string): Promise<Buffer> {
    try {
        const response = await fetch(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`);
        if (!response.ok) {
            throw new Error('Failed to retrieve file from IPFS');
        }
        const arrayBuffer = await response.arrayBuffer();
        return Buffer.from(arrayBuffer);
    } catch (error) {
        console.error('Error retrieving from IPFS:', error);
        throw new Error('Failed to retrieve file from IPFS');
    }
}

// Verify file integrity
export async function verifyFileIntegrity(
    ipfsHash: string,
    expectedHash: string
): Promise<boolean> {
    try {
        const buffer = await getFileFromIPFS(ipfsHash);
        const actualHash = generateFileHash(buffer);
        return actualHash === expectedHash;
    } catch (error) {
        console.error('Error verifying file integrity:', error);
        return false;
    }
}

// Delete file from IPFS (optional - Pinata doesn't support deletion)
export async function deleteFromIPFS(ipfsHash: string): Promise<boolean> {
    try {
        // Note: Pinata doesn't support file deletion in their API
        // Files are stored permanently on IPFS
        // This is by design for immutability
        console.warn('IPFS files cannot be deleted - they are permanent');
        return false;
    } catch (error) {
        console.error('Error deleting from IPFS:', error);
        return false;
    }
}
